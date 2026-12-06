
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import insert
import pandas as pd
from datetime import timedelta
from io import BytesIO

from backend.app.core.database import get_db
from backend.app.models.database_models import Store, Product, Sale

from fastapi import Query

from backend.app.services.forecasting import (
    prepare_demand_features,
    split_demand_data,
    evaluate_baseline,
    evaluate_moving_average,
    train_random_forest,
    evaluate_predictions,
    get_feature_importance,
    forecast_future_demand,
    calculate_inventory_recommendation
)

router = APIRouter(prefix="/sales", tags=["Sales"])


@router.post("/upload")
async def upload_sales(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    try:
        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        df = pd.read_csv(BytesIO(content))

        required = [
            "Invoice", "StockCode",
            "Quantity", "Price", "InvoiceDate"
        ]

        missing = [col for col in required if col not in df.columns]

        if missing:
            raise HTTPException(
                status_code=400,
                detail={"missing_columns": missing}
            )

        raw_rows = len(df)

        df["Quantity"] = pd.to_numeric(
            df["Quantity"], errors="coerce"
        )
        df["Price"] = pd.to_numeric(
            df["Price"], errors="coerce"
        )
        df["InvoiceDate"] = pd.to_datetime(
            df["InvoiceDate"], errors="coerce"
        )

        df = df.dropna(subset=required).copy()

        # Identify cancelled invoices and invalid rows
        cancelled_mask = (
            df["Invoice"].astype(str).str.startswith("C")
        )
        cancelled_rows = int(cancelled_mask.sum())

        return_mask = df["Quantity"] < 0
        invalid_price_mask = df["Price"] <= 0

        returns_rows = int(return_mask.sum())
        invalid_price_rows = int(invalid_price_mask.sum())

        # Keep valid completed sales only
        sales = df[
            (~cancelled_mask)
            & (df["Quantity"] > 0)
            & (df["Price"] > 0)
        ].copy()

        if sales.empty:
            raise HTTPException(
                status_code=400,
                detail="No valid sales records found."
            )

        sales["Invoice"] = sales["Invoice"].astype(str)
        sales["StockCode"] = sales["StockCode"].astype(str)
        sales["Revenue"] = sales["Quantity"] * sales["Price"]

        # 1. Create or retrieve the store
        store = db.query(Store).filter(
            Store.name == file.filename
        ).first()

        if store is None:
            store = Store(
                name=file.filename,
                platform="CSV Import"
            )
            db.add(store)
            db.flush()

        # 2. Save new products
        existing_codes = set(
            db.query(Product.stock_code)
            .filter(Product.store_id == store.id)
            .all()
        )
        existing_codes = {code[0] for code in existing_codes}

        products_to_add = {}

        for row in sales.itertuples(index=False):
            code = str(row.StockCode)

            if code not in existing_codes and code not in products_to_add:
                description = getattr(row, "Description", None)

                products_to_add[code] = Product(
                    store_id=store.id,
                    stock_code=code,
                    name=(
                        str(description)
                        if pd.notna(description)
                        else None
                    )
                )

        if products_to_add:
            db.add_all(list(products_to_add.values()))
            db.flush()

        # 3. Save sales in batches
        batch = []
        saved_rows = 0

        for row in sales.itertuples(index=False):
            batch.append({
                "store_id": store.id,
                "invoice": str(row.Invoice),
                "stock_code": str(row.StockCode),
                "quantity": int(row.Quantity),
                "unit_price": float(row.Price),
                "revenue": float(row.Revenue),
                "invoice_date": row.InvoiceDate.to_pydatetime()
            })

            if len(batch) >= 5000:
                db.execute(insert(Sale), batch)
                saved_rows += len(batch)
                batch.clear()

        if batch:
            db.execute(insert(Sale), batch)
            saved_rows += len(batch)

        # Commit everything together
        db.commit()

        return {
            "message": "Sales file processed and saved successfully.",
            "filename": file.filename,
            "store_id": store.id,
            "saved_sales_rows": saved_rows,
            "new_products_saved": len(products_to_add),

            "data_quality": {
                "raw_rows": raw_rows,
                "valid_sales_rows": len(sales),
                "cancelled_invoice_rows": cancelled_rows,
                "return_rows": returns_rows,
                "invalid_price_rows": invalid_price_rows
            },

            "sales_summary": {
                "total_orders": int(sales["Invoice"].nunique()),
                "total_products": int(sales["StockCode"].nunique()),
                "total_quantity": int(sales["Quantity"].sum()),
                "total_revenue": round(
                    float(sales["Revenue"].sum()), 2
                ),
                "date_from": str(sales["InvoiceDate"].min()),
                "date_to": str(sales["InvoiceDate"].max())
            }
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail=f"Could not process file: {str(e)}"
        )

    finally:
        await file.close()


from sqlalchemy import func

@router.get("/summary")
def get_sales_summary(db: Session = Depends(get_db)):

    result = db.query(
        func.count(Sale.id).label("total_records"),
        func.count(func.distinct(Sale.invoice)).label("total_orders"),
        func.count(func.distinct(Sale.stock_code)).label("total_products"),
        func.sum(Sale.quantity).label("total_quantity"),
        func.sum(Sale.revenue).label("total_revenue"),
        func.min(Sale.invoice_date).label("date_from"),
        func.max(Sale.invoice_date).label("date_to")
    ).one()

    return {
        "total_records": result.total_records or 0,
        "total_orders": result.total_orders or 0,
        "total_products": result.total_products or 0,
        "total_quantity": result.total_quantity or 0,
        "total_revenue": round(float(result.total_revenue or 0), 2),
        "date_from": str(result.date_from),
        "date_to": str(result.date_to)
    }


@router.get("/daily")
def get_daily_sales(db: Session = Depends(get_db)):

    results = (
        db.query(
            func.date(Sale.invoice_date).label("date"),
            func.count(func.distinct(Sale.invoice)).label("total_orders"),
            func.sum(Sale.quantity).label("total_quantity"),
            func.sum(Sale.revenue).label("total_revenue")
        )
        .group_by(func.date(Sale.invoice_date))
        .order_by(func.date(Sale.invoice_date))
        .all()
    )

    return {
        "daily_sales": [
            {
                "date": str(row.date),
                "total_orders": row.total_orders,
                "total_quantity": row.total_quantity,
                "total_revenue": round(float(row.total_revenue or 0), 2)
            }
            for row in results
        ]
    }


@router.get("/top-products")
def get_top_products(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    if limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100."
        )

    results = (
        db.query(
            Sale.stock_code,
            func.sum(Sale.quantity).label("total_quantity"),
            func.sum(Sale.revenue).label("total_revenue"),
            func.count(func.distinct(Sale.invoice)).label("total_orders")
        )
        .group_by(Sale.stock_code)
        .order_by(func.sum(Sale.quantity).desc())
        .limit(limit)
        .all()
    )

    return {
        "top_products": [
            {
                "stock_code": row.stock_code,
                "total_quantity": int(row.total_quantity),
                "total_revenue": round(float(row.total_revenue), 2),
                "total_orders": row.total_orders
            }
            for row in results
        ]
    }


@router.get("/products/{stock_code}")
def get_product_details(
    stock_code: str,
    db: Session = Depends(get_db)
):
    result = (
        db.query(
            Sale.stock_code,
            func.sum(Sale.quantity).label("total_quantity"),
            func.sum(Sale.revenue).label("total_revenue"),
            func.count(func.distinct(Sale.invoice)).label("total_orders"),
            func.avg(Sale.unit_price).label("average_price"),
            func.min(Sale.invoice_date).label("first_sale"),
            func.max(Sale.invoice_date).label("last_sale")
        )
        .filter(Sale.stock_code == stock_code)
        .group_by(Sale.stock_code)
        .first()
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found."
        )

    product = (
        db.query(Product)
        .filter(
            Product.stock_code == stock_code,
            Product.store_id == 1
        )
        .first()
    )

    return {
        "stock_code": result.stock_code,
        "name": product.name if product else None,
        "total_quantity": int(result.total_quantity or 0),
        "total_revenue": round(float(result.total_revenue or 0), 2),
        "total_orders": result.total_orders,
        "average_price": round(float(result.average_price or 0), 2),
        "first_sale": str(result.first_sale),
        "last_sale": str(result.last_sale)
    }


from sqlalchemy import cast, Date

@router.get("/products/{stock_code}/demand")
def get_product_demand(
    stock_code: str,
    db: Session = Depends(get_db)
):
    daily_data = (
        db.query(
            cast(Sale.invoice_date, Date).label("sale_date"),
            func.sum(Sale.quantity).label("daily_quantity")
        )
        .filter(Sale.stock_code == stock_code)
        .group_by(cast(Sale.invoice_date, Date))
        .order_by(cast(Sale.invoice_date, Date))
        .all()
    )

    if not daily_data:
        raise HTTPException(
            status_code=404,
            detail="Product demand data not found"
        )

    # Map actual sales by date
    daily_map = {
        row.sale_date: int(row.daily_quantity)
        for row in daily_data
    }

    # Build a complete calendar including zero-sales days
    start_date = daily_data[0].sale_date
    end_date = daily_data[-1].sale_date

    calendar_demand = []
    current_date = start_date

    while current_date <= end_date:
        calendar_demand.append({
            "date": current_date,
            "quantity": daily_map.get(current_date, 0)
        })
        current_date += timedelta(days=1)

    total_quantity = sum(
        item["quantity"] for item in calendar_demand
    )

    calendar_days = len(calendar_demand)

    active_days = sum(
        item["quantity"] > 0 for item in calendar_demand
    )

    zero_sales_days = calendar_days - active_days

    last_30_days = calendar_demand[-30:]

    average_daily_demand = total_quantity / calendar_days

    last_30_average = (
        sum(item["quantity"] for item in last_30_days)
        / len(last_30_days)
    )

    return {
        "stock_code": stock_code,
        "total_quantity": total_quantity,
        "calendar_days": calendar_days,
        "active_days": active_days,
        "zero_sales_days": zero_sales_days,
        "average_daily_demand": round(average_daily_demand, 2),
        "max_daily_demand": max(
            item["quantity"] for item in calendar_demand
        ),
        "last_30_calendar_days_average": round(last_30_average, 2),
        "daily_demand": [
            {
                "date": str(item["date"]),
                "quantity": item["quantity"]
            }
            for item in calendar_demand
        ]
    }

@router.get("/products/{stock_code}/forecast")
def forecast_product_demand(
    stock_code: str,
    current_stock: float = Query(..., ge=0),
    db: Session = Depends(get_db),
):
    daily_data = (
        db.query(
            cast(Sale.invoice_date, Date).label("sale_date"),
            func.sum(Sale.quantity).label("daily_quantity")
        )
        .filter(Sale.stock_code == stock_code)
        .group_by(cast(Sale.invoice_date, Date))
        .order_by(cast(Sale.invoice_date, Date))
        .all()
    )

    if not daily_data:
        raise HTTPException(
            status_code=404,
            detail="Product demand data not found"
        )

    daily_map = {
        row.sale_date: int(row.daily_quantity)
        for row in daily_data
    }

    current_date = daily_data[0].sale_date
    end_date = daily_data[-1].sale_date

    calendar_demand = []

    while current_date <= end_date:
        calendar_demand.append({
            "date": current_date,
            "quantity": daily_map.get(current_date, 0)
        })
        current_date += timedelta(days=1)

    if len(calendar_demand) <= 30:
        raise HTTPException(
            status_code=400,
            detail="At least 31 calendar days are required"
        )

    # Prepare features and split data
    features = prepare_demand_features(calendar_demand)

    X_train, X_test, y_train, y_test = split_demand_data(features)

    # Evaluate baseline models
    results = evaluate_baseline(X_test, y_test)

    moving_average_results = evaluate_moving_average(
        X_test, y_test
    )

    # Train Random Forest
    rf_model, rf_predictions = train_random_forest(
        X_train, y_train, X_test
    )

    rf_results = evaluate_predictions(
        y_test.to_numpy(),
        rf_predictions,
        "Random Forest"
    )

    # Feature importance
    feature_importance = get_feature_importance(
        rf_model,
        X_train.columns
    )

    # Forecast future demand
    future_forecast = forecast_future_demand(
        calendar_demand,
        horizon=30
    )

    # Calculate forecast errors
    forecast_errors = y_test.to_numpy() - rf_predictions

    # Inventory recommendation
    inventory_result = calculate_inventory_recommendation(
        forecasts=future_forecast,
        current_stock=current_stock,
        forecast_errors=forecast_errors,
        lead_time_days=7
    )

    return {
        "stock_code": stock_code,
        "model": results["model"],
        "total_calendar_days": len(calendar_demand),
        "training_rows": len(X_train),
        "testing_rows": len(X_test),
        "test_start_date": str(
            features.iloc[len(X_train)]["date"].date()
        ),
        "test_end_date": str(
            features.iloc[-1]["date"].date()
        ),
        "evaluation": results,
        "moving_average_evaluation": moving_average_results,
        "random_forest_evaluation": rf_results,
        "feature_importance": feature_importance,
        "future_forecast": future_forecast,
        "inventory_recommendation": inventory_result
    }
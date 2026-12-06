import pandas as pd
import numpy as np


def prepare_demand_features(daily_demand: list[dict]) -> pd.DataFrame:
    """
    Convert daily demand records into a feature-ready DataFrame.
    """

    df = pd.DataFrame(daily_demand)

    if df.empty:
        raise ValueError("No demand data available.")

    df["date"] = pd.to_datetime(df["date"])
    df = df.sort_values("date").reset_index(drop=True)

    # Calendar features
    df["day_of_week"] = df["date"].dt.day_of_week
    df["day_of_month"] = df["date"].dt.day
    df["month"] = df["date"].dt.month
    df["year"] = df["date"].dt.year
    df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)

    # Historical demand features
    df["lag_1"] = df["quantity"].shift(1)
    df["lag_7"] = df["quantity"].shift(7)
    df["rolling_mean_7"] = df["quantity"].shift(1).rolling(7).mean()
    df["rolling_mean_30"] = df["quantity"].shift(1).rolling(30).mean()

    return df.dropna().reset_index(drop=True)


def split_demand_data(df: pd.DataFrame):
    feature_columns = [
        "day_of_week",
        "day_of_month",
        "month",
        "year",
        "is_weekend",
        "lag_1",
        "lag_7",
        "rolling_mean_7",
        "rolling_mean_30",
    ]

    X = df[feature_columns]
    y = df["quantity"]

    split_index = int(len(df) * 0.8)

    X_train = X.iloc[:split_index]
    X_test = X.iloc[split_index:]

    y_train = y.iloc[:split_index]
    y_test = y.iloc[split_index:]

    return X_train, X_test, y_train, y_test

def evaluate_baseline(X_test, y_test):
    # Predict demand using the same weekday from last week
    predictions = X_test["lag_7"].to_numpy()
    actual = y_test.to_numpy()

    errors = actual - predictions

    mae = np.mean(np.abs(errors))
    rmse = np.sqrt(np.mean(errors ** 2))

    total_actual = np.sum(np.abs(actual))
    wape = (
        np.sum(np.abs(errors)) / total_actual * 100
        if total_actual != 0 else 0
    )

    return {
        "model": "Seasonal Naive (7-day)",
        "MAE": round(mae, 2),
        "RMSE": round(rmse, 2),
        "WAPE": round(wape, 2)
    }

if __name__ == "__main__":
    dates = pd.date_range(
        start="2025-01-01",
        periods=120,
        freq="D"
    )

    sample_data = [
        {
            "date": date,
            "quantity": 100 + (date.day_of_week * 10)
        }
        for date in dates
    ]

    features = prepare_demand_features(sample_data)

    X_train, X_test, y_train, y_test = split_demand_data(features)

    results = evaluate_baseline(X_test, y_test)

    print("Total rows:", len(features))
    print("Training rows:", len(X_train))
    print("Testing rows:", len(X_test))
    print("Baseline Results:", results)

def evaluate_moving_average(X_test, y_test):
    predictions = X_test["rolling_mean_7"].to_numpy()
    actual = y_test.to_numpy()

    errors = actual - predictions

    mae = np.mean(np.abs(errors))
    rmse = np.sqrt(np.mean(errors ** 2))

    total_actual = np.sum(np.abs(actual))
    wape = (
        np.sum(np.abs(errors)) / total_actual * 100
        if total_actual != 0 else 0
    )

    return {
        "model": "Moving Average (7-day)",
        "MAE": round(float(mae), 2),
        "RMSE": round(float(rmse), 2),
        "WAPE": round(float(wape), 2)
    }

from sklearn.ensemble import RandomForestRegressor


def train_random_forest(X_train, y_train, X_test):
    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    return model, predictions

def evaluate_predictions(actual, predictions, model_name):
    errors = actual - predictions

    mae = np.mean(np.abs(errors))
    rmse = np.sqrt(np.mean(errors ** 2))

    total_actual = np.sum(np.abs(actual))
    wape = (
        np.sum(np.abs(errors)) / total_actual * 100
        if total_actual != 0 else 0
    )

    return {
        "model": model_name,
        "MAE": round(float(mae), 2),
        "RMSE": round(float(rmse), 2),
        "WAPE": round(float(wape), 2)
    }

def get_feature_importance(model, feature_names):
    importance = pd.DataFrame({
        "feature": feature_names,
        "importance": model.feature_importances_
    })

    return importance.sort_values(
        by="importance",
        ascending=False
    ).to_dict(orient="records")

def forecast_future_demand(daily_demand, horizon=30):
    from datetime import timedelta
    from sklearn.ensemble import RandomForestRegressor

    features = prepare_demand_features(daily_demand)

    feature_columns = [
        "day_of_week",
        "day_of_month",
        "month",
        "year",
        "is_weekend",
        "lag_1",
        "lag_7",
        "rolling_mean_7",
        "rolling_mean_30",
    ]

    X_train = features[feature_columns]
    y_train = features["quantity"]

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    history = [
        {
            "date": pd.to_datetime(item["date"]),
            "quantity": float(item["quantity"])
        }
        for item in daily_demand
    ]

    forecasts = []
    last_date = history[-1]["date"]

    for day in range(1, horizon + 1):
        next_date = last_date + timedelta(days=day)

        temporary_data = history + [{
            "date": next_date,
            "quantity": 0
        }]

        next_features = prepare_demand_features(temporary_data)

        prediction = model.predict(
            next_features[feature_columns].tail(1)
        )[0]

        prediction = max(0, float(prediction))

        forecasts.append({
            "date": str(next_date.date()),
            "predicted_quantity": round(prediction, 2)
        })

        history.append({
            "date": next_date,
            "quantity": prediction
        })

    return forecasts


def calculate_inventory_recommendation(
    forecasts,
    current_stock,
    forecast_errors,
    lead_time_days=7,
    service_level_z=1.65
):
    forecast_values = [
        item["predicted_quantity"] for item in forecasts
    ]

    average_daily_demand = float(np.mean(forecast_values))
    forecast_error_std = float(np.std(forecast_errors))

    safety_stock = service_level_z * forecast_error_std * np.sqrt(
        lead_time_days
    )

    lead_time_demand = sum(forecast_values[:lead_time_days])

    reorder_point = lead_time_demand + safety_stock

    target_stock = sum(forecast_values) + safety_stock

    should_reorder = bool(current_stock <= reorder_point)

    recommended_quantity = (
        max(0, int(np.ceil(target_stock - current_stock)))
        if should_reorder else 0
    )

    days_of_stock = (
        current_stock / average_daily_demand
        if average_daily_demand > 0 else None
    )

    return {
    "current_stock": float(current_stock),
    "lead_time_days": int(lead_time_days),
    "average_daily_demand": round(float(average_daily_demand), 2),
    "lead_time_demand": round(float(lead_time_demand), 2),
    "safety_stock": round(float(safety_stock), 2),
    "reorder_point": round(float(reorder_point), 2),
    "should_reorder": bool(should_reorder),
    "recommended_order_quantity": int(recommended_quantity),
    "days_of_stock": (
        round(float(days_of_stock), 2)
        if days_of_stock is not None else None
    )
}
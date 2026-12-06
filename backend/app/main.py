
from fastapi import FastAPI
from backend.app.api.sales import router as sales_router
from backend.app.core.database import engine, Base
from backend.app.models import database_models

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Seller Assistant API",
    description="AI-powered business management platform",
    version="1.0.0"
)

app.include_router(sales_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to Seller Assistant API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/db-health")
def database_health():
    from sqlalchemy import text

    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {"database": "connected"}

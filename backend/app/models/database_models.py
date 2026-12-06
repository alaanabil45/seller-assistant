
from sqlalchemy import (
    Column, Integer, String, Float,
    DateTime, ForeignKey, UniqueConstraint
)
from backend.app.core.database import Base


class Store(Base):
    __tablename__ = "stores"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    platform = Column(String(50), nullable=True)


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    store_id = Column(
        Integer, ForeignKey("stores.id"), nullable=False
    )
    stock_code = Column(String(100), nullable=False)
    name = Column(String(255), nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "store_id", "stock_code",
            name="unique_store_product"
        ),
    )


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    store_id = Column(
        Integer, ForeignKey("stores.id"), nullable=False
    )
    invoice = Column(String(100), nullable=False)
    stock_code = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)
    revenue = Column(Float, nullable=False)
    invoice_date = Column(DateTime, nullable=False)

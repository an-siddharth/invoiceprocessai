
from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Numeric,
    DateTime,
    func
)

from app.database.connection import Base

class InvoiceRecord(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)

    vendor_name = Column(String(255), nullable=False, index=True)
    invoice_number = Column(String(100), nullable=False, index=True)

    invoice_date = Column(Date, nullable=True)
    due_date = Column(Date, nullable=True)

    currency = Column(String(10), default="INR")

    subtotal = Column(Numeric(12, 2), nullable=False)
    tax_amount = Column(Numeric(12, 2), nullable=False)
    total_amount = Column(Numeric(12, 2), nullable=False)

    purchase_order_number = Column(String(100), nullable=True)

    status = Column(String(50), default="processing")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id = Column(Integer, primary_key=True, index=True)

    po_number = Column(String(100), unique=True, nullable=False)
    vendor_name = Column(String(255), nullable=False)

    approved_amount = Column(Numeric(12, 2), nullable=False)

    status = Column(String(50), default="approved")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
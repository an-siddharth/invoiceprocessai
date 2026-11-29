from pydantic import BaseModel, Field
from datetime import date
from decimal import Decimal
from typing import Optional

class InvoiceData(BaseModel):
    vendor_name: str = Field(description="Name of the invoice vendor")
    invoice_number: str = Field(description="Unique invoice number")

    invoice_date: Optional[date] = None
    due_date: Optional[date] = None

    currency: str = Field(default="INR")

    subtotal: Decimal = Field(ge=0)
    tax_amount: Decimal = Field(ge=0)
    total_amount: Decimal = Field(gt=0)

    purchase_order_number: Optional[str] = None

class InvoiceStatus:
    PROCESSING = "processing"
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    REJECTED = "rejected"
    FLAGGED = "flagged"
    DUPLICATE = "duplicate"
    PAYMENT_READY = "payment_ready"
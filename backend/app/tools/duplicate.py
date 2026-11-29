
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.models import InvoiceRecord

def check_duplicate(
    db: Session,
    vendor_name: str,
    invoice_number: str
) -> bool:

    existing_invoice = db.query(InvoiceRecord).filter(
        func.lower(func.trim(InvoiceRecord.vendor_name))
        == vendor_name.strip().lower(),

        func.lower(func.trim(InvoiceRecord.invoice_number))
        == invoice_number.strip().lower()
    ).first()

    return existing_invoice is not None
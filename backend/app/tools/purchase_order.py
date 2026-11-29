
from sqlalchemy.orm import Session
from decimal import Decimal

from app.database.models import PurchaseOrder
from app.schemas.invoice import InvoiceData

def match_purchase_order(
    db: Session,
    invoice: InvoiceData
) -> dict:

    if not invoice.purchase_order_number:
        return {
            "matched": False,
            "reason": "Invoice has no purchase order number"
        }

    purchase_order = db.query(PurchaseOrder).filter(
        PurchaseOrder.po_number == invoice.purchase_order_number
    ).first()

    if not purchase_order:
        return {
            "matched": False,
            "reason": "Purchase order not found"
        }

    # Check vendor
    if purchase_order.vendor_name.strip().lower() != invoice.vendor_name.strip().lower():
        return {
            "matched": False,
            "reason": "Vendor name mismatch"
        }

    # Check approved amount
    if Decimal(str(purchase_order.approved_amount)) != invoice.total_amount:
        return {
            "matched": False,
            "reason": "Invoice amount does not match purchase order amount"
        }

    # Check PO status
    if purchase_order.status != "approved":
        return {
            "matched": False,
            "reason": "Purchase order is not approved"
        }

    return {
        "matched": True,
        "reason": "Invoice successfully matched with purchase order"
    }
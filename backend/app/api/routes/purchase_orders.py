from fastapi import APIRouter, HTTPException
from sqlalchemy.exc import IntegrityError

from app.database.connection import SessionLocal
from app.database.models import PurchaseOrder
from app.schemas.purchase_order import (
    PurchaseOrderCreate,
    PurchaseOrderResponse,
)

router = APIRouter(prefix="/purchase-orders", tags=["purchase orders"])


@router.get("", response_model=list[PurchaseOrderResponse])
def list_purchase_orders():
    with SessionLocal() as db:
        return (
            db.query(PurchaseOrder)
            .order_by(PurchaseOrder.id.desc())
            .all()
        )


@router.post("", response_model=PurchaseOrderResponse, status_code=201)
def create_purchase_order(order_data: PurchaseOrderCreate):
    with SessionLocal() as db:
        existing = (
            db.query(PurchaseOrder)
            .filter(PurchaseOrder.po_number == order_data.po_number)
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=409,
                detail="A purchase order with this PO number already exists.",
            )

        order = PurchaseOrder(
            po_number=order_data.po_number,
            vendor_name=order_data.vendor_name,
            approved_amount=order_data.approved_amount,
            status="approved",
        )

        try:
            db.add(order)
            db.commit()
            db.refresh(order)
            return order
        except IntegrityError:
            db.rollback()
            raise HTTPException(
                status_code=409,
                detail="A purchase order with this PO number already exists.",
            )
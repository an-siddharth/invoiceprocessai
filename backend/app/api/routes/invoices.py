import logging
import os
import tempfile

from fastapi import APIRouter, File, HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from app.agents.runner import run_invoice
from typing import Literal

from pydantic import BaseModel

from app.database.connection import SessionLocal
from app.database.models import InvoiceRecord
from app.schemas.invoice import InvoiceStatus

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/invoices", tags=["invoices"])
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

class InvoiceDecisionRequest(BaseModel):
    decision: Literal["approve", "reject"]


@router.post("/upload")
async def upload_invoice(file: UploadFile = File(...)):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF invoice.",
        )

    temp_path = None

    try:
        file_descriptor, temp_path = tempfile.mkstemp(suffix=".pdf")

        size = 0
        with os.fdopen(file_descriptor, "wb") as temp_file:
            while chunk := await file.read(1024 * 1024):
                size += len(chunk)

                if size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="PDF must be 10 MB or smaller.",
                    )

                temp_file.write(chunk)

        result = await run_in_threadpool(run_invoice, temp_path)

        return {
            "invoice_id": result.get("invoice_id"),
            "decision": result.get("decision"),
            "status": result.get("status"),
            "invoice_data": result.get("invoice_data"),
            "validation_result": result.get("validation_result"),
            "is_duplicate": result.get("is_duplicate"),
            "po_match_result": result.get("po_match_result"),
            "errors": result.get("errors", []),
            "warnings": result.get("warnings", []),
        }

    except HTTPException:
        raise
    except Exception:
        logger.exception("Invoice processing failed")
        raise HTTPException(
            status_code=500,
            detail="Invoice processing failed. Check the backend terminal.",
        )
    finally:
        await file.close()

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

@router.get("")
def list_invoices():
    with SessionLocal() as db:
        invoices = (
            db.query(InvoiceRecord)
            .order_by(InvoiceRecord.created_at.desc())
            .all()
        )

        return [
            {
                "id": invoice.id,
                "vendor_name": invoice.vendor_name,
                "invoice_number": invoice.invoice_number,
                "invoice_date": invoice.invoice_date,
                "due_date": invoice.due_date,
                "currency": invoice.currency,
                "subtotal": invoice.subtotal,
                "tax_amount": invoice.tax_amount,
                "total_amount": invoice.total_amount,
                "purchase_order_number": invoice.purchase_order_number,
                "status": invoice.status,
                "created_at": invoice.created_at,
            }
            for invoice in invoices
        ]


@router.patch("/{invoice_id}/decision")
def decide_invoice(
    invoice_id: int,
    request: InvoiceDecisionRequest,
):
    with SessionLocal() as db:
        invoice = (
            db.query(InvoiceRecord)
            .filter(InvoiceRecord.id == invoice_id)
            .first()
        )

        if invoice is None:
            raise HTTPException(status_code=404, detail="Invoice not found.")

        reviewable_statuses = {
            InvoiceStatus.PENDING_APPROVAL,
            InvoiceStatus.FLAGGED,
        }
        if invoice.status not in reviewable_statuses:
            raise HTTPException(
                status_code=409,
                detail=f"Invoice cannot be reviewed from status '{invoice.status}'.",
            )

        if request.decision == "approve":
            invoice.status = InvoiceStatus.APPROVED
        else:
            invoice.status = InvoiceStatus.REJECTED

        db.commit()
        db.refresh(invoice)

        return {
            "invoice_id": invoice.id,
            "status": invoice.status,
        }
from app.agents.state import InvoiceAgentState
from app.database.connection import SessionLocal
from app.schemas.invoice import InvoiceData

from app.tools.extraction import extract_invoice_data
from app.tools.validation import validate_invoice
from app.tools.duplicate import check_duplicate
from app.tools.purchase_order import match_purchase_order

def extract_invoice_node(state: InvoiceAgentState):
    invoice = extract_invoice_data(state["file_path"])

    return {
        "invoice_data": invoice.model_dump(mode="json"),
        "errors": [],
        "warnings": []
    }

def validate_invoice_node(state: InvoiceAgentState):
    invoice = InvoiceData.model_validate(state["invoice_data"])
    result = validate_invoice(invoice)

    return {
        "validation_result": result,
        "errors": result["errors"],
        "warnings": result["warnings"]
    }

def duplicate_check_node(state: InvoiceAgentState):
    invoice = InvoiceData.model_validate(state["invoice_data"])

    with SessionLocal() as db:
        duplicate = check_duplicate(
            db,
            invoice.vendor_name,
            invoice.invoice_number
        )

    return {
        "is_duplicate": duplicate
    }

def purchase_order_node(state: InvoiceAgentState):
    invoice = InvoiceData.model_validate(state["invoice_data"])

    with SessionLocal() as db:
        result = match_purchase_order(db, invoice)

    return {
        "po_match_result": result
    }

def decision_node(state: InvoiceAgentState):
    if state["is_duplicate"]:
        return {
            "decision": "duplicate",
            "status": "duplicate"
        }

    if not state["validation_result"]["is_valid"]:
        return {
            "decision": "flag",
            "status": "flagged"
        }

    po_result = state["po_match_result"]

    if not po_result["matched"]:
        return {
            "decision": "flag",
            "status": "flagged",
            "warnings": state["warnings"] + [
                po_result["reason"]
            ]
        }

    return {
        "decision": "approval_required",
        "status": "pending_approval"
    }
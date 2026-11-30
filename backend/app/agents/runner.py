from app.agents.graph import invoice_graph
from app.agents.state import InvoiceAgentState


def run_invoice(file_path: str) -> InvoiceAgentState:
    initial_state: InvoiceAgentState = {
        "file_path": file_path,
        "invoice_data": None,
        "validation_result": None,
        "is_duplicate": False,
        "po_match_result": None,
        "decision": None,
        "errors": [],
        "warnings": [],
        "invoice_id": None,
        "human_decision": None,
        "status": "processing",
    }

    return invoice_graph.invoke(initial_state)
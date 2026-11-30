from langgraph.graph import END, START, StateGraph

from app.agents.nodes import (
    decision_node,
    duplicate_check_node,
    extract_invoice_node,
    purchase_order_node,
    save_invoice_node,
    validate_invoice_node,
)
from app.agents.state import InvoiceAgentState


def route_decision(state: InvoiceAgentState):
    if state.get("decision") == "duplicate":
        return END

    return "save_invoice"


def build_invoice_graph():
    builder = StateGraph(InvoiceAgentState)

    builder.add_node("extract_invoice", extract_invoice_node)
    builder.add_node("validate_invoice", validate_invoice_node)
    builder.add_node("check_duplicate", duplicate_check_node)
    builder.add_node("match_purchase_order", purchase_order_node)
    builder.add_node("decide", decision_node)
    builder.add_node("save_invoice", save_invoice_node)

    builder.add_edge(START, "extract_invoice")
    builder.add_edge("extract_invoice", "validate_invoice")
    builder.add_edge("validate_invoice", "check_duplicate")
    builder.add_edge("check_duplicate", "match_purchase_order")
    builder.add_edge("match_purchase_order", "decide")
    builder.add_conditional_edges("decide", route_decision)
    builder.add_edge("save_invoice", END)

    return builder.compile()


invoice_graph = build_invoice_graph()
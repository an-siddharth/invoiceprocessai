
from typing import TypedDict, Optional, Any

class InvoiceAgentState(TypedDict):

    # Uploaded invoice
    file_path: str

    # Extracted invoice information
    invoice_data: Optional[dict]

    # Validation results
    validation_result: Optional[dict]

    # Duplicate detection
    is_duplicate: bool

    # Purchase order matching
    po_match_result: Optional[dict]

    # Agent decision
    decision: Optional[str]

    # Issues and warnings
    errors: list[str]
    warnings: list[str]

    # Database record
    invoice_id: Optional[int]

    # Human approval
    human_decision: Optional[str]

    # Final status
    status: Optional[str]
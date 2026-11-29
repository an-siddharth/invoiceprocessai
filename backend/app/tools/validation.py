
from app.schemas.invoice import InvoiceData

def validate_invoice(invoice: InvoiceData) -> dict:
    errors = []
    warnings = []

    # 1. Check required fields
    if not invoice.vendor_name.strip():
        errors.append("Vendor name is missing")

    if not invoice.invoice_number.strip():
        errors.append("Invoice number is missing")

    # 2. Check monetary values
    if invoice.subtotal < 0:
        errors.append("Subtotal cannot be negative")

    if invoice.tax_amount < 0:
        errors.append("Tax amount cannot be negative")

    if invoice.total_amount <= 0:
        errors.append("Total amount must be greater than zero")

    # 3. Check subtotal + tax = total
    calculated_total = invoice.subtotal + invoice.tax_amount

    if calculated_total != invoice.total_amount:
        errors.append(
            f"Total mismatch: expected {calculated_total}, "
            f"but invoice shows {invoice.total_amount}"
        )

    # 4. Check dates
    if invoice.invoice_date and invoice.due_date:
        if invoice.due_date < invoice.invoice_date:
            errors.append("Due date is before invoice date")

    if invoice.due_date is None:
        warnings.append("Due date is missing")

    if invoice.purchase_order_number is None:
        warnings.append("Purchase order number is missing")

    return {
        "is_valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings
    }
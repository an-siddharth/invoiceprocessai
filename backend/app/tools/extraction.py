
import os
import json
import fitz

from dotenv import load_dotenv
from google import genai
from app.schemas.invoice import InvoiceData

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

def extract_pdf_text(file_path: str) -> str:
    """Extract text from an invoice PDF."""

    document = fitz.open(file_path)

    text = ""

    for page in document:
        text += page.get_text() + "\n"

    document.close()

    if not text.strip():
        raise ValueError(
            "No readable text found in PDF. Scanned PDFs need OCR."
        )

    return text

def extract_invoice_data(file_path: str) -> InvoiceData:
    """Extract structured invoice information using Gemini."""

    invoice_text = extract_pdf_text(file_path)

    prompt = f"""
    You are an expert invoice data extraction system.

    Extract the following information from this invoice:

    - vendor_name
    - invoice_number
    - invoice_date
    - due_date
    - currency
    - subtotal
    - tax_amount
    - total_amount
    - purchase_order_number

    Rules:
    1. Never invent missing information.
    2. Use YYYY-MM-DD for dates.
    3. Use numeric values for monetary amounts.
    4. If an optional field is missing, return null.
    5. Return only valid JSON.
    6. Do not calculate or guess missing invoice values.

    Invoice text:
    {invoice_text}
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=prompt,
        config={
            "response_mime_type": "application/json"
        }
    )

    extracted_data = json.loads(response.text)

    return InvoiceData.model_validate(extracted_data)
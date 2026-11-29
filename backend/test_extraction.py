
import sys
import json

from app.tools.extraction import extract_invoice_data

def main():
    if len(sys.argv) < 2:
        print("Usage: python test_extraction.py <pdf_path>")
        return

    file_path = sys.argv[1]

    print("\nProcessing invoice...\n")

    try:
        invoice = extract_invoice_data(file_path)

        print("INVOICE EXTRACTED SUCCESSFULLY")
        print("-" * 40)

        print(
            json.dumps(
                invoice.model_dump(mode="json"),
                indent=4
            )
        )

    except Exception as e:
        print(f"\nEXTRACTION FAILED: {e}")

if __name__ == "__main__":
    main()
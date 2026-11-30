import { useState } from "react";
import type { FormEvent } from "react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

type UploadResult = {
  invoice_id: number | null;
  decision: string;
  status: string;
  invoice_data: {
    vendor_name: string;
    invoice_number: string;
    purchase_order_number: string | null;
  };
  po_match_result?: {
    matched: boolean;
    reason: string;
  };
  warnings: string[];
  errors: string[];
};

type UploadFormProps = {
  isOpen: boolean;
  onClose: () => void;
  onUploaded: (result: UploadResult) => void;
};

async function getErrorMessage(response: Response) {
  try {
    const body = await response.json();
    return body.detail ?? `Upload failed (${response.status})`;
  } catch {
    return `Upload failed (${response.status})`;
  }
}

export default function UploadForm({
  isOpen,
  onClose,
  onUploaded,
}: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<UploadResult | null>(null);

  if (!isOpen) return null;

  function closeForm() {
    if (uploading) return;
    setFile(null);
    setError("");
    setResult(null);
    onClose();
  }

  function handleFileChange(selectedFile?: File) {
    setError("");
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setError("Choose a PDF invoice.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("The PDF must be 10 MB or smaller.");
      return;
    }

    setFile(selectedFile);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_URL}/invoices/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const uploadResult: UploadResult = await response.json();
      setResult(uploadResult);
      onUploaded(uploadResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invoice upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="upload-modal-backdrop" onMouseDown={closeForm}>
      <section
        className="upload-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="upload-modal-heading">
          <div>
            <p className="upload-modal-eyebrow">INVOICE PROCESSING</p>
            <h2 id="upload-modal-title">Upload an invoice</h2>
          </div>
          <button
            className="upload-modal-close"
            type="button"
            onClick={closeForm}
            disabled={uploading}
            aria-label="Close upload dialog"
          >
            ×
          </button>
        </div>

        {!result ? (
          <form onSubmit={handleSubmit}>
            <label className="upload-dropzone">
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => handleFileChange(event.target.files?.[0])}
                disabled={uploading}
              />
              <span className="upload-dropzone-icon" aria-hidden="true">
                ↑
              </span>
              <strong>{file ? file.name : "Choose a PDF invoice"}</strong>
              <span className="upload-dropzone-hint">
                PDF format · Maximum file size 10 MB
              </span>
            </label>

            {error && <p className="upload-form-error">{error}</p>}

            <div className="upload-form-actions">
              <button
                className="upload-cancel-button"
                type="button"
                onClick={closeForm}
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                className="upload-submit-button"
                type="submit"
                disabled={!file || uploading}
              >
                {uploading ? "Processing invoice…" : "Upload and process"}
              </button>
            </div>
          </form>
        ) : (
          <div className="upload-result">
            <span className="upload-result-check" aria-hidden="true">
              ✓
            </span>
            <p className="upload-modal-eyebrow">PROCESSING COMPLETE</p>
            <h3>{result.invoice_data.vendor_name}</h3>
            <p className="upload-result-number">
              {result.invoice_data.invoice_number}
            </p>
            <span className={`upload-result-status status-${result.status}`}>
              {result.status.replaceAll("_", " ")}
            </span>

            {result.po_match_result && (
              <p className="upload-result-reason">
                PO check: {result.po_match_result.reason}
              </p>
            )}

            {result.warnings.length > 0 && (
              <p className="upload-result-reason">
                {result.warnings.join(" · ")}
              </p>
            )}

            {result.errors.length > 0 && (
              <p className="upload-form-error">
                {result.errors.join(" · ")}
              </p>
            )}

            <div className="upload-form-actions">
              <button
                className="upload-submit-button"
                type="button"
                onClick={closeForm}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
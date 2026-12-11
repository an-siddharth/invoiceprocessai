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
  warnings?: string[];
  errors?: string[];
};

type FileResult = {
  fileName: string;
  result?: UploadResult;
  error?: string;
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
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState("");
  const [results, setResults] = useState<FileResult[]>([]);

  if (!isOpen) return null;

  function closeForm() {
    if (uploading) return;

    setFiles([]);
    setResults([]);
    setCurrentIndex(0);
    setError("");
    onClose();
  }

  function handleFileChange(selectedFiles: FileList | null) {
    const selected = Array.from(selectedFiles ?? []);
    const validFiles: File[] = [];
    const invalidMessages: string[] = [];

    for (const file of selected) {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        invalidMessages.push(`${file.name} is not a PDF.`);
      } else if (file.size > MAX_FILE_SIZE) {
        invalidMessages.push(`${file.name} is larger than 10 MB.`);
      } else {
        validFiles.push(file);
      }
    }

    setFiles(validFiles);
    setResults([]);
    setCurrentIndex(0);
    setError(invalidMessages.join(" "));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (files.length === 0 || uploading) return;

    setUploading(true);
    setError("");
    setResults([]);

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      setCurrentIndex(index);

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

        const result: UploadResult = await response.json();

        setResults((previous) => [...previous, { fileName: file.name, result }]);
        onUploaded(result);
      } catch (err) {
        setResults((previous) => [
          ...previous,
          {
            fileName: file.name,
            error: err instanceof Error ? err.message : "Upload failed.",
          },
        ]);
      }
    }

    setCurrentIndex(files.length);
    setUploading(false);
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
            <h2 id="upload-modal-title">Upload invoices</h2>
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

        <form onSubmit={handleSubmit}>
          <label className="upload-dropzone">
            <input
              type="file"
              accept="application/pdf,.pdf"
              multiple
              disabled={uploading}
              onChange={(event) => handleFileChange(event.target.files)}
            />
            <span className="upload-dropzone-icon" aria-hidden="true">
              ↑
            </span>
            <strong>
              {files.length === 0
                ? "Choose PDF invoices"
                : `${files.length} PDF${files.length === 1 ? "" : "s"} selected`}
            </strong>
            <span className="upload-dropzone-hint">
              Select multiple PDFs · Maximum 10 MB each
            </span>
          </label>

          {files.length > 0 && results.length === 0 && (
            <ul className="upload-file-list">
              {files.map((file) => (
                <li key={`${file.name}-${file.lastModified}`}>{file.name}</li>
              ))}
            </ul>
          )}

          {error && <p className="upload-form-error">{error}</p>}

          {uploading && (
            <p className="upload-progress">
              Processing invoice {currentIndex + 1} of {files.length}:{" "}
              {files[currentIndex]?.name}
            </p>
          )}

          {results.length > 0 && (
            <div className="upload-batch-results">
              <p className="upload-modal-eyebrow">
                {uploading ? "PROCESSING RESULTS" : "BATCH COMPLETE"}
              </p>

              {results.map((item, index) => (
                <div
                  className={`upload-batch-result ${
                    item.error ? "has-error" : ""
                  }`}
                  key={`${item.fileName}-${index}`}
                >
                  <div>
                    <strong>
                      {item.result?.invoice_data.invoice_number ?? item.fileName}
                    </strong>
                    <span>
                      {item.error
                        ? item.error
                        : item.result?.invoice_data.vendor_name}
                    </span>
                  </div>

                  {item.result && (
                    <span
                      className={`upload-result-status status-${item.result.status}`}
                    >
                      {item.result.status.replaceAll("_", " ")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="upload-form-actions">
            <button
              className="upload-cancel-button"
              type="button"
              onClick={closeForm}
              disabled={uploading}
            >
              {results.length > 0 && !uploading ? "Done" : "Cancel"}
            </button>

            <button
              className="upload-submit-button"
              type="submit"
              disabled={files.length === 0 || uploading || results.length > 0}
            >
              {uploading
                ? "Processing…"
                : results.length > 0
                  ? "Batch complete"
                  : `Process ${files.length || ""} invoice${files.length === 1 ? "" : "s"}`}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
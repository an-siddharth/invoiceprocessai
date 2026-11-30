import { useState } from "react";
import type { Invoice, InvoiceDecision } from "../api/invoices";

type StatusFilter =
  | "all"
  | "needs_review"
  | "pending_approval"
  | "flagged"
  | "approved"
  | "rejected"
  | "duplicate";

type InvoicesPageProps = {
  invoices: Invoice[];
  searchQuery: string;
  reviewOnly?: boolean;
  onDecision: (invoiceId: number, decision: InvoiceDecision) => Promise<void>;
};

function formatMoney(amount: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString("en-IN") : "—";
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

export default function InvoicesPage({
  invoices,
  searchQuery,
  reviewOnly = false,
  onDecision,
}: InvoicesPageProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    reviewOnly ? "needs_review" : "all",
  );
  const [savingId, setSavingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  const query = searchQuery.trim().toLowerCase();

  const visibleInvoices = invoices.filter((invoice) => {
    const matchesSearch = [
      invoice.vendor_name,
      invoice.invoice_number,
      invoice.purchase_order_number ?? "",
    ].some((value) => value.toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "needs_review" &&
        ["flagged", "pending_approval"].includes(invoice.status)) ||
      invoice.status === statusFilter;

    const isReviewable =
      invoice.status === "flagged" || invoice.status === "pending_approval";

    return matchesSearch && matchesStatus && (!reviewOnly || isReviewable);
  });

  async function handleDecision(
    invoice: Invoice,
    decision: InvoiceDecision,
  ) {
    const confirmed = window.confirm(
      `${decision === "approve" ? "Approve" : "Reject"} invoice ${invoice.invoice_number}?`,
    );

    if (!confirmed) return;

    setSavingId(invoice.id);
    setActionError("");

    try {
      await onDecision(invoice.id, decision);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not update the invoice.",
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <main className="invoices-page">
      <div className="invoices-heading">
        <div>
          <p className="invoices-eyebrow">
            {reviewOnly ? "HUMAN REVIEW" : "ACCOUNTS PAYABLE"}
          </p>
          <h1>{reviewOnly ? "Review queue" : "All invoices"}</h1>
          <p className="invoices-subtitle">
            {reviewOnly
              ? "Review flagged and pending invoices."
              : "Search and track processed invoices."}
          </p>
        </div>

        <label className="invoice-filter">
          <span>Status</span>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
          >
            <option value="all">All statuses</option>
            <option value="needs_review">Needs review</option>
            <option value="pending_approval">Pending approval</option>
            <option value="flagged">Flagged</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="duplicate">Duplicate</option>
          </select>
        </label>
      </div>

      {actionError && (
        <p className="invoices-error" role="alert">
          {actionError}
        </p>
      )}

      <section className="invoices-table-card">
        <div className="invoices-table-heading">
          <h2>{reviewOnly ? "Invoices to review" : "Invoice records"}</h2>
          <span>{visibleInvoices.length} shown</span>
        </div>

        <div className="invoices-table-scroll">
          <table className="invoices-table">
            <thead>
              <tr>
                <th>Vendor / invoice</th>
                <th>Invoice date</th>
                <th>Due date</th>
                <th>PO number</th>
                <th>Total</th>
                <th>Status</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {visibleInvoices.length === 0 ? (
                <tr>
                  <td className="invoices-empty" colSpan={7}>
                    {invoices.length === 0
                      ? "No invoices have been uploaded yet."
                      : "No invoices match these search and status filters."}
                  </td>
                </tr>
              ) : (
                visibleInvoices.map((invoice) => {
                  const reviewable =
                    invoice.status === "flagged" ||
                    invoice.status === "pending_approval";

                  return (
                    <tr key={invoice.id}>
                      <td>
                        <strong>{invoice.vendor_name}</strong>
                        <span className="invoices-secondary">
                          {invoice.invoice_number}
                        </span>
                      </td>
                      <td>{formatDate(invoice.invoice_date)}</td>
                      <td>{formatDate(invoice.due_date)}</td>
                      <td>{invoice.purchase_order_number ?? "—"}</td>
                      <td className="invoices-amount">
                        {formatMoney(invoice.total_amount, invoice.currency)}
                      </td>
                      <td>
                        <span
                          className={`invoices-status invoices-status-${invoice.status}`}
                        >
                          {statusLabel(invoice.status)}
                        </span>
                      </td>
                      <td>
                        {reviewable ? (
                          <div className="invoices-actions">
                            <button
                              className="invoice-action-approve"
                              type="button"
                              disabled={savingId === invoice.id}
                              onClick={() =>
                                void handleDecision(invoice, "approve")
                              }
                            >
                              {savingId === invoice.id ? "Saving…" : "Approve"}
                            </button>
                            <button
                              className="invoice-action-reject"
                              type="button"
                              disabled={savingId === invoice.id}
                              onClick={() =>
                                void handleDecision(invoice, "reject")
                              }
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="invoices-secondary">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p className="invoices-footnote">
          Approving records a human decision. Payments are not executed by this app.
        </p>
      </section>
    </main>
  );
}
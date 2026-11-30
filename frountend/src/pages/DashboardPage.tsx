import SummaryCard from "../components/SummaryCard";

export type DashboardInvoice = {
  id: number;
  vendor_name: string;
  invoice_number: string;
  total_amount: number;
  currency: string;
  status: string;
  created_at: string | null;
  purchase_order_number: string | null;
};

type DashboardPageProps = {
  invoices: DashboardInvoice[];
  searchQuery: string;
  onUploadClick: () => void;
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

export default function DashboardPage({
  invoices,
  searchQuery,
  onUploadClick,
}: DashboardPageProps) {
  const needsReview = invoices.filter(
    (invoice) =>
      invoice.status === "flagged" || invoice.status === "pending_approval",
  ).length;

  const approved = invoices.filter(
    (invoice) => invoice.status === "approved",
  ).length;

  const rejected = invoices.filter(
    (invoice) => invoice.status === "rejected",
  ).length;

  const query = searchQuery.trim().toLowerCase();

  const recentInvoices = [...invoices]
    .filter((invoice) =>
      [
        invoice.vendor_name,
        invoice.invoice_number,
        invoice.purchase_order_number ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    )
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  return (
    <main className="dashboard-page">
      <section className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">ACCOUNTS PAYABLE</p>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Track invoice processing and review activity.
          </p>
        </div>

        <button
          className="dashboard-upload-button"
          type="button"
          onClick={onUploadClick}
        >
          <span aria-hidden="true">＋</span>
          Upload invoice
        </button>
      </section>

      <section className="dashboard-summary" aria-label="Invoice summary">
        <SummaryCard
          title="Total invoices"
          value={invoices.length}
          detail="Invoices processed"
          icon={<span>#</span>}
        />
        <SummaryCard
          title="Needs review"
          value={needsReview}
          detail="Flagged or pending approval"
          icon={<span>!</span>}
        />
        <SummaryCard
          title="Approved"
          value={approved}
          detail="Human approved"
          icon={<span>✓</span>}
        />
        <SummaryCard
          title="Rejected"
          value={rejected}
          detail="Human rejected"
          icon={<span>×</span>}
        />
      </section>

      <section className="dashboard-recent">
        <div className="dashboard-section-heading">
          <div>
            <p className="dashboard-eyebrow">LATEST ACTIVITY</p>
            <h2>Recent invoices</h2>
          </div>
          <span className="dashboard-count">{invoices.length} total</span>
        </div>

        {recentInvoices.length === 0 ? (
          <div className="dashboard-empty">
            <span className="dashboard-empty-mark" aria-hidden="true">
              {query ? "⌕" : "＋"}
            </span>
            <h3>
              {query
                ? "No matching invoices"
                : "No invoices yet"}
            </h3>
            <p>
              {query
                ? "Try another vendor, invoice number, or PO number."
                : "Upload a PDF to start processing invoices."}
            </p>
            {!query && (
              <button type="button" onClick={onUploadClick}>
                Upload your first invoice
              </button>
            )}
          </div>
        ) : (
          <div className="dashboard-invoice-list">
            {recentInvoices.map((invoice) => (
              <article className="dashboard-invoice-row" key={invoice.id}>
                <div className="dashboard-invoice-main">
                  <span className="dashboard-invoice-mark" aria-hidden="true">
                    {invoice.vendor_name.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <strong>{invoice.vendor_name}</strong>
                    <span>{invoice.invoice_number}</span>
                  </div>
                </div>

                <span className="dashboard-invoice-date">
                  {formatDate(invoice.created_at)}
                </span>

                <strong className="dashboard-invoice-amount">
                  {formatMoney(invoice.total_amount, invoice.currency)}
                </strong>

                <span
                  className={`dashboard-status dashboard-status-${invoice.status}`}
                >
                  {statusLabel(invoice.status)}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
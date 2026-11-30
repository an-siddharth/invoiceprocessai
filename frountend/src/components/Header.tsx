type HeaderProps = {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onUploadClick: () => void;
};

export default function Header({
  searchQuery,
  onSearchChange,
  onUploadClick,
}: HeaderProps) {
  return (
    <header className="app-header">
      <a className="header-brand" href="#dashboard" aria-label="InvoiceAgentAI home">
        <span className="header-brand-mark">IA</span>
        <span className="header-brand-name">
          InvoiceAgent<span>AI</span>
        </span>
      </a>

      <label className="header-search">
        <svg
          className="header-search-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search vendor, invoice, PO…"
          aria-label="Search invoices"
        />
      </label>

      <div className="header-right">
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#dashboard">Dashboard</a>
          <a href="#invoices">Invoices</a>
        </nav>

        <span className="system-status">
          <span className="system-status-dot" />
          System ready
        </span>

        <button
          className="header-upload-button"
          onClick={onUploadClick}
          type="button"
        >
          <span aria-hidden="true">＋</span>
          Upload
        </button>
      </div>
    </header>
  );
}
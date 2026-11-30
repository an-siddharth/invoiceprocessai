export type AppPage =
  | "dashboard"
  | "invoices"
  | "review"
  | "purchase-orders";

type SidebarProps = {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
};

const navItems: { id: AppPage; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "grid" },
  { id: "invoices", label: "All invoices", icon: "document" },
  { id: "review", label: "Review queue", icon: "check" },
  { id: "purchase-orders", label: "Purchase orders", icon: "document" },
];

function NavIcon({ name }: { name: string }) {
  if (name === "grid") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="2.5" y="2.5" width="6" height="6" rx="1" />
        <rect x="11.5" y="2.5" width="6" height="6" rx="1" />
        <rect x="2.5" y="11.5" width="6" height="6" rx="1" />
        <rect x="11.5" y="11.5" width="6" height="6" rx="1" />
      </svg>
    );
  }

  if (name === "document") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M5 2.5h7l3.5 3.5v11.5H5z" />
        <path d="M12 2.5V6h3.5M7.5 10h6M7.5 13h6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" />
      <path d="m6.7 10.2 2.2 2.2 4.5-4.7" />
    </svg>
  );
}

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="app-sidebar">
      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`sidebar-link ${activePage === item.id ? "active" : ""}`}
            type="button"
            aria-current={activePage === item.id ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-link-icon">
              <NavIcon name={item.icon} />
            </span>
            <span>{item.label}</span>
            {item.id === "review" && <span className="sidebar-link-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-dot" />
        <span>Invoice workflow active</span>
      </div>
    </aside>
  );
}
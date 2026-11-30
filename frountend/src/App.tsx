import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header";
import Sidebar, { type AppPage } from "./components/Sidebar";
import UploadForm from "./components/UploadForm";
import DashboardPage from "./pages/DashboardPage";
import InvoicesPage from "./pages/InvoicesPage";
import PurchaseOrdersPage from "./pages/PurchaseOrdersPage";
import {
  createPurchaseOrder,
  getInvoices,
  getPurchaseOrders,
  submitInvoiceDecision,
  type Invoice,
  type NewPurchaseOrder,
  type PurchaseOrder,
} from "./api/invoices";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState<AppPage>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [error, setError] = useState("");
  const [purchaseOrderError, setPurchaseOrderError] = useState("");

  const refreshInvoices = useCallback(async () => {
    try {
      setInvoices(await getInvoices());
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load invoices.",
      );
    }
  }, []);

  const refreshPurchaseOrders = useCallback(async () => {
    try {
      setPurchaseOrders(await getPurchaseOrders());
      setPurchaseOrderError("");
    } catch (err) {
      setPurchaseOrderError(
        err instanceof Error
          ? err.message
          : "Could not load purchase orders.",
      );
    }
  }, []);

  useEffect(() => {
    void refreshInvoices();
    void refreshPurchaseOrders();
  }, [refreshInvoices, refreshPurchaseOrders]);

  async function handleDecision(
    invoiceId: number,
    decision: "approve" | "reject",
  ) {
    await submitInvoiceDecision(invoiceId, decision);
    await refreshInvoices();
  }

  async function handleCreatePurchaseOrder(order: NewPurchaseOrder) {
    await createPurchaseOrder(order);
    await refreshPurchaseOrders();
  }

  return (
    <div className="app-root">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onUploadClick={() => setIsUploadOpen(true)}
      />

      <div className="app-body">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
        />

        <div className="app-main">
          {error && <p className="app-api-error">{error}</p>}

          {activePage === "dashboard" ? (
            <DashboardPage
              invoices={invoices}
              searchQuery={searchQuery}
              onUploadClick={() => setIsUploadOpen(true)}
            />
          ) : activePage === "purchase-orders" ? (
            <>
              {purchaseOrderError && (
                <p className="app-api-error">{purchaseOrderError}</p>
              )}
              <PurchaseOrdersPage
                purchaseOrders={purchaseOrders}
                onCreate={handleCreatePurchaseOrder}
              />
            </>
          ) : (
            <InvoicesPage
              invoices={invoices}
              searchQuery={searchQuery}
              reviewOnly={activePage === "review"}
              onDecision={handleDecision}
            />
          )}
        </div>
      </div>

      <UploadForm
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploaded={() => {
          void refreshInvoices();
        }}
      />
    </div>
  );
}

export default App;
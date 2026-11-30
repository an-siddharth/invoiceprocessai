import { useState } from "react";
import type {
  NewPurchaseOrder,
  PurchaseOrder,
} from "../api/invoices";

type PurchaseOrdersPageProps = {
  purchaseOrders: PurchaseOrder[];
  onCreate: (order: NewPurchaseOrder) => Promise<void>;
};

export default function PurchaseOrdersPage({
  purchaseOrders,
  onCreate,
}: PurchaseOrdersPageProps) {
  const [poNumber, setPoNumber] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await onCreate({
        po_number: poNumber.trim(),
        vendor_name: vendorName.trim(),
        approved_amount: Number(amount),
      });

      setPoNumber("");
      setVendorName("");
      setAmount("");
      setSuccess("Purchase order created and approved.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create purchase order.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="purchase-orders-page">
      <header className="purchase-orders-heading">
        <p className="purchase-orders-eyebrow">ACCOUNTS PAYABLE</p>
        <h1>Purchase orders</h1>
        <p>Manage approved purchase orders used for invoice matching.</p>
      </header>

      <section className="po-create-card">
        <h2>Add a purchase order</h2>
        <p>New purchase orders are created with approved status.</p>

        <form className="po-form" onSubmit={handleSubmit}>
          <label>
            PO number
            <input
              value={poNumber}
              onChange={(event) => setPoNumber(event.target.value)}
              placeholder="e.g. PO-104"
              maxLength={100}
              required
            />
          </label>

          <label>
            Vendor name
            <input
              value={vendorName}
              onChange={(event) => setVendorName(event.target.value)}
              placeholder="Vendor name"
              maxLength={255}
              required
            />
          </label>

          <label>
            Approved amount
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              required
            />
          </label>

          <button className="po-create-button" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Create purchase order"}
          </button>
        </form>

        {error && <p className="po-message po-error">{error}</p>}
        {success && <p className="po-message po-success">{success}</p>}
      </section>

      <section className="po-list-card">
        <div className="po-list-heading">
          <h2>Saved purchase orders</h2>
          <span>{purchaseOrders.length} total</span>
        </div>

        {purchaseOrders.length === 0 ? (
          <p className="po-empty">No purchase orders have been added yet.</p>
        ) : (
          <div className="po-table-scroll">
            <table className="po-table">
              <thead>
                <tr>
                  <th>PO number</th>
                  <th>Vendor</th>
                  <th>Approved amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.po_number}</td>
                    <td>{order.vendor_name}</td>
                    <td>
                      {Number(order.approved_amount).toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR",
                      })}
                    </td>
                    <td>
                      <span className="po-status">{order.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
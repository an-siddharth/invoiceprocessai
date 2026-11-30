const API_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export type Invoice = {
  id: number;
  vendor_name: string;
  invoice_number: string;
  invoice_date: string | null;
  due_date: string | null;
  currency: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  purchase_order_number: string | null;
  status: string;
  created_at: string | null;
};

export async function getInvoices(): Promise<Invoice[]> {
  const response = await fetch(`${API_URL}/invoices`);

  if (!response.ok) {
    let message = `Could not load invoices (${response.status})`;

    try {
      const body = await response.json();
      message = body.detail ?? message;
    } catch {
      // Keep the default message if the response isn't JSON.
    }

    throw new Error(message);
  }

  return response.json();
}

export type InvoiceDecision = "approve" | "reject";

export async function submitInvoiceDecision(
  invoiceId: number,
  decision: InvoiceDecision,
): Promise<void> {
  const response = await fetch(
    `${API_URL}/invoices/${invoiceId}/decision`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    },
  );

  if (!response.ok) {
    let message = `Could not update invoice (${response.status})`;

    try {
      const body = await response.json();
      message = body.detail ?? message;
    } catch {
      // Keep the default message if the response isn't JSON.
    }

    throw new Error(message);
  }
}

export type PurchaseOrder = {
  id: number;
  po_number: string;
  vendor_name: string;
  approved_amount: number | string;
  status: string;
};

export type NewPurchaseOrder = {
  po_number: string;
  vendor_name: string;
  approved_amount: number;
};

async function readError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return body.detail ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function getPurchaseOrders(): Promise<PurchaseOrder[]> {
  const response = await fetch(`${API_URL}/purchase-orders`);
  if (!response.ok) throw new Error(await readError(response));
  return response.json();
}

export async function createPurchaseOrder(
  order: NewPurchaseOrder,
): Promise<PurchaseOrder> {
  const response = await fetch(`${API_URL}/purchase-orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });

  if (!response.ok) throw new Error(await readError(response));
  return response.json();
}
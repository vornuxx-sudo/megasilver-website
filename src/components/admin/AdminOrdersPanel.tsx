import { useMemo, useState } from "react";
import { CheckCircle2, FileText, Search, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import type { CustomerSummary, OrderRecord, OrderStatus } from "@/lib/types";
import { formatUZS } from "@/lib/format";
import { translations } from "@/locales/translations";
import { OrderBoard } from "./OrderBoard";

const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "confirmed",
  "processing",
  "shipping",
  "delivered",
  "cancelled",
];

export function AdminOrdersPanel({
  orders,
  customers,
  canPayments,
  onUpdateOrder,
  onReviewPayment,
  onViewReceipt,
}: {
  orders: OrderRecord[];
  customers: CustomerSummary[];
  canPayments: boolean;
  onUpdateOrder: (payload: {
    id: string;
    status?: OrderStatus;
    estimated_delivery_at?: string | null;
    delivery_fee_uzs?: number;
  }) => Promise<void>;
  onReviewPayment: (payload: {
    orderId: string;
    decision: "approved" | "rejected";
    reason?: string;
  }) => Promise<void>;
  onViewReceipt: (orderId: string) => Promise<{ dataBase64: string; mimeType: string }>;
}) {
  const [view, setView] = useState<"orders" | "customers">("orders");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [selectedCustomerPhone, setSelectedCustomerPhone] = useState<string | null>(null);
  const [etaDrafts, setEtaDrafts] = useState<Record<string, string>>({});
  const [feeDrafts, setFeeDrafts] = useState<Record<string, string>>({});

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (selectedCustomerPhone && o.customer_phone !== selectedCustomerPhone) return false;
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (paymentFilter !== "all" && o.payment_status !== paymentFilter) return false;
      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q)
      );
    });
  }, [orders, query, statusFilter, paymentFilter, selectedCustomerPhone]);

  const openReceipt = async (orderId: string) => {
    try {
      const { dataBase64, mimeType } = await onViewReceipt(orderId);
      const binary = atob(dataBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(blobUrl), 15_000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open receipt");
    }
  };

  return (
    <div className="mt-6 space-y-4 text-xs">
      {view === "orders" && (
        <OrderBoard
          orders={orders}
          onMove={(id, status) => onUpdateOrder({ id, status })}
          onOpen={(num) => setQuery(num)}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-border bg-card p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setView("orders");
              setSelectedCustomerPhone(null);
            }}
            className={`rounded-full border px-3.5 py-1.5 uppercase ${
              view === "orders" ? "border-obsidian bg-obsidian text-ivory" : "border-border bg-ivory"
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setView("customers")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 uppercase ${
              view === "customers" ? "border-obsidian bg-obsidian text-ivory" : "border-border bg-ivory"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Customers ({customers.length})
          </button>
        </div>

        {view === "orders" && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search order, name, phone..."
                className="rounded-full border border-border bg-ivory py-1.5 pl-8 pr-3"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-full border border-border bg-ivory px-3 py-1.5"
            >
              <option value="all">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="rounded-full border border-border bg-ivory px-3 py-1.5"
            >
              <option value="all">All Payments</option>
              <option value="pending_confirmation">Pending</option>
              <option value="receipt_submitted">Receipt Submitted</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        )}
      </div>

      {selectedCustomerPhone && view === "orders" && (
        <div className="flex items-center justify-between border border-gold/50 bg-gold/10 px-4 py-2">
          <span>Showing order history for <strong>{selectedCustomerPhone}</strong></span>
          <button
            type="button"
            onClick={() => setSelectedCustomerPhone(null)}
            className="underline"
          >
            Show all orders
          </button>
        </div>
      )}

      {view === "customers" ? (
        <div className="overflow-x-auto border border-border bg-card">
          <table className="w-full text-left">
            <thead className="border-b border-border bg-secondary uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Customer</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Telegram</th>
                <th className="p-3">Orders</th>
                <th className="p-3">Total Spent</th>
                <th className="p-3 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => (
                <tr key={c.phone}>
                  <td className="p-3 font-medium">{c.full_name}</td>
                  <td className="p-3">{c.phone}</td>
                  <td className="p-3">{c.telegram_username ? `@${c.telegram_username}` : "—"}</td>
                  <td className="p-3">{c.order_count}</td>
                  <td className="p-3 font-medium">{formatUZS(c.total_spent_uzs)}</td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomerPhone(c.phone);
                        setView("orders");
                      }}
                      className="rounded-full border border-obsidian px-3 py-1 uppercase hover:bg-obsidian hover:text-ivory"
                    >
                      View Orders
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : filteredOrders.length === 0 ? (
        <p className="rounded-[22px] border border-border bg-card p-8 text-center text-muted-foreground">
          No matching orders found.
        </p>
      ) : (
        filteredOrders.map((order) => (
          <div key={order.id} className="rounded-[22px] border border-border bg-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="font-editorial text-xl text-foreground">{order.order_number}</p>
                <p className="text-muted-foreground">
                  {new Date(order.created_at).toLocaleString()} · {order.source}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="border border-border bg-ivory px-2.5 py-1 uppercase">
                  Payment: {order.payment_method} ({order.payment_status})
                </span>
              </div>
            </div>

            {/* Status stepper: each click updates the order and the customer's tracking card on /account. */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Order status">
              {ORDER_STATUSES.map((st) => {
                const on = order.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={on}
                    onClick={() => !on && void onUpdateOrder({ id: order.id, status: st })}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium uppercase tracking-wide transition-colors ${
                      on
                        ? st === "cancelled"
                          ? "border-destructive bg-destructive text-destructive-foreground"
                          : "border-emerald-500 bg-emerald-500 text-white"
                        : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                    }`}
                  >
                    {translations.uz.statuses[st]}
                  </button>
                );
              })}
              <span className="ml-auto text-muted-foreground">Customer sees: {translations.uz.statuses[order.status]}</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <p><strong>Customer:</strong> {order.customer_name} ({order.customer_phone})</p>
                {order.telegram_username && <p><strong>Telegram:</strong> @{order.telegram_username}</p>}
                <p><strong>Region:</strong> {order.delivery_region} ({order.delivery_method})</p>
                <p><strong>Address:</strong> {order.delivery_address}</p>
                {order.instructions && <p><strong>Notes:</strong> {order.instructions}</p>}
              </div>
              <div className="space-y-1">
                {order.items.map((item) => (
                  <p key={item.id}>
                    • {item.product_name_uz}
                    {item.selected_size ? ` (${item.selected_size})` : ""} × {item.quantity} —{" "}
                    {formatUZS(item.line_total_uzs)}
                  </p>
                ))}
                <p className="pt-1 text-muted-foreground">
                  Subtotal: {formatUZS(order.subtotal_uzs)} · Discount: -{formatUZS(order.discount_uzs)} · Delivery: {formatUZS(order.delivery_fee_uzs)}
                </p>
                <p className="font-semibold text-foreground">Total: {formatUZS(order.total_uzs)}</p>
              </div>
            </div>

            {/* Delivery ETA, Delivery Fee & Payment Receipt Review Controls */}
            <div className="grid gap-3 border-t border-border pt-3 lg:grid-cols-3">
              <div className="flex items-end gap-2">
                <label className="flex-1">
                  <span className="uppercase text-muted-foreground">Estimated Delivery</span>
                  <input
                    type="datetime-local"
                    value={
                      etaDrafts[order.id] ??
                      (order.estimated_delivery_at
                        ? new Date(order.estimated_delivery_at).toISOString().slice(0, 16)
                        : "")
                    }
                    onChange={(e) => setEtaDrafts({ ...etaDrafts, [order.id]: e.target.value })}
                    className="mt-1 w-full border border-border bg-ivory px-2.5 py-1.5"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const val = etaDrafts[order.id];
                    void onUpdateOrder({
                      id: order.id,
                      estimated_delivery_at: val ? new Date(val).toISOString() : null,
                    });
                  }}
                  className="border border-obsidian px-3 py-1.5 uppercase"
                >
                  Set ETA
                </button>
              </div>

              <div className="flex items-end gap-2">
                <label className="flex-1">
                  <span className="uppercase text-muted-foreground">Delivery Fee (UZS)</span>
                  <input
                    type="number"
                    min={0}
                    value={feeDrafts[order.id] ?? String(order.delivery_fee_uzs)}
                    onChange={(e) => setFeeDrafts({ ...feeDrafts, [order.id]: e.target.value })}
                    className="mt-1 w-full border border-border bg-ivory px-2.5 py-1.5"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    void onUpdateOrder({
                      id: order.id,
                      delivery_fee_uzs: Math.max(0, Number(feeDrafts[order.id] ?? order.delivery_fee_uzs) || 0),
                    })
                  }
                  className="border border-obsidian px-3 py-1.5 uppercase"
                >
                  Update Fee
                </button>
              </div>

              {canPayments && (
                <div className="flex flex-wrap items-end justify-end gap-2">
                  {order.payment_receipt_path && (
                    <button
                      type="button"
                      onClick={() => void openReceipt(order.id)}
                      className="inline-flex items-center gap-1 border border-gold px-3 py-1.5 uppercase text-foreground hover:bg-gold/15"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Inspect Receipt
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void onReviewPayment({ orderId: order.id, decision: "approved" })}
                    className="inline-flex items-center gap-1 border border-emerald-700 px-3 py-1.5 uppercase text-emerald-800 hover:bg-emerald-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const reason = prompt("Reason for rejecting payment receipt:") ?? "Receipt mismatch";
                      void onReviewPayment({ orderId: order.id, decision: "rejected", reason });
                    }}
                    className="inline-flex items-center gap-1 border border-destructive px-3 py-1.5 uppercase text-destructive hover:bg-destructive/10"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
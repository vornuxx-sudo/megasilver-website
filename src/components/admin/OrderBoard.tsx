import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Banknote, CheckCircle2, PackageOpen, Truck } from "lucide-react";
import type { OrderRecord, OrderStatus } from "@/lib/types";
import { formatUZS } from "@/lib/format";
import { translations } from "@/locales/translations";

const COLUMNS: { id: OrderStatus; dot: string }[] = [
  { id: "new", dot: "bg-sky-400" },
  { id: "confirmed", dot: "bg-indigo-400" },
  { id: "processing", dot: "bg-amber-400" },
  { id: "shipping", dot: "bg-violet-400" },
  { id: "delivered", dot: "bg-emerald-400" },
  { id: "cancelled", dot: "bg-rose-400" },
];

const ACTIVE: OrderStatus[] = ["new", "confirmed", "processing", "shipping"];

/** Stats + drag-and-drop status board. Dropping a card (or using its menu) updates the order and the customer's tracker. */
export function OrderBoard({
  orders,
  onMove,
  onOpen,
}: {
  orders: OrderRecord[];
  onMove: (id: string, status: OrderStatus) => Promise<void>;
  onOpen: (orderNumber: string) => void;
}) {
  const [optimistic, setOptimistic] = useState<Record<string, OrderStatus>>({});
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<OrderStatus | null>(null);

  // Fresh data from the server replaces any optimistic guesses.
  useEffect(() => setOptimistic({}), [orders]);

  const statusOf = (o: OrderRecord): OrderStatus => optimistic[o.id] ?? o.status;
  const stats = [
    { label: "Total orders", value: String(orders.length), icon: PackageOpen },
    { label: "In progress", value: String(orders.filter((o) => ACTIVE.includes(statusOf(o))).length), icon: Truck },
    { label: "Delivered", value: String(orders.filter((o) => statusOf(o) === "delivered").length), icon: CheckCircle2 },
    {
      label: "Revenue",
      value: formatUZS(orders.filter((o) => statusOf(o) !== "cancelled").reduce((s, o) => s + o.total_uzs, 0)),
      icon: Banknote,
    },
  ];

  const move = async (o: OrderRecord, to: OrderStatus) => {
    if (statusOf(o) === to) return;
    setOptimistic((m) => ({ ...m, [o.id]: to }));
    try {
      await onMove(o.id, to);
    } catch (err) {
      setOptimistic((m) => {
        const next = { ...m };
        delete next[o.id];
        return next;
      });
      toast.error(err instanceof Error ? err.message : "Could not update order");
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex items-center gap-3 rounded-2xl border border-border p-4 ${i === 0 ? "bg-emerald-600 text-white" : "bg-card"}`}
          >
            <span className={`grid h-10 w-10 place-items-center rounded-full ${i === 0 ? "bg-white/20" : "bg-foreground/10"}`}>
              <s.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className={`text-[11px] uppercase tracking-wide ${i === 0 ? "text-white/80" : "text-muted-foreground"}`}>{s.label}</p>
              <p className="truncate text-lg font-semibold">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex snap-x gap-3 overflow-x-auto pb-2">
        {COLUMNS.map((col) => {
          const list = orders.filter((o) => statusOf(o) === col.id);
          return (
            <section
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.id);
              }}
              onDragLeave={() => setOver((c) => (c === col.id ? null : c))}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const o = orders.find((x) => x.id === (dragId ?? e.dataTransfer.getData("text/plain")));
                setDragId(null);
                if (o) void move(o, col.id);
              }}
              className={`w-[260px] flex-none snap-start rounded-2xl border p-3 transition-colors ${
                over === col.id ? "border-emerald-400 bg-emerald-500/10" : "border-border bg-card/60"
              }`}
              aria-label={`${translations.uz.statuses[col.id]}, ${list.length} orders`}
            >
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                {translations.uz.statuses[col.id]}
                <span className="ml-auto rounded-full bg-foreground/10 px-2 py-0.5 text-xs">{list.length}</span>
              </h3>
              <div className="grid min-h-[56px] gap-2.5">
                {list.map((o) => (
                  <article
                    key={o.id}
                    draggable
                    onDragStart={(e) => {
                      setDragId(o.id);
                      e.dataTransfer.setData("text/plain", o.id);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={() => {
                      setDragId(null);
                      setOver(null);
                    }}
                    className={`cursor-grab rounded-xl border border-border bg-card p-3 shadow-sm active:cursor-grabbing ${dragId === o.id ? "opacity-40" : ""}`}
                  >
                    <button type="button" onClick={() => onOpen(o.order_number)} className="block w-full text-left">
                      <p className="font-semibold">{o.order_number}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {o.customer_name} · {o.customer_phone}
                      </p>
                    </button>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span>
                        {o.items.length} item{o.items.length === 1 ? "" : "s"}
                      </span>
                      <b>{formatUZS(o.total_uzs)}</b>
                    </div>
                    <p className="mt-1 text-[11px] uppercase text-muted-foreground">
                      {o.payment_method} · {o.payment_status}
                    </p>
                    <select
                      aria-label={`Move ${o.order_number}`}
                      value={statusOf(o)}
                      onChange={(e) => void move(o, e.target.value as OrderStatus)}
                      className="mt-2 w-full rounded-lg border border-border bg-background px-2 py-1 text-xs"
                    >
                      {COLUMNS.map((c) => (
                        <option key={c.id} value={c.id}>
                          Move to: {translations.uz.statuses[c.id]}
                        </option>
                      ))}
                    </select>
                  </article>
                ))}
                {list.length === 0 && (
                  <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">Drop an order here</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

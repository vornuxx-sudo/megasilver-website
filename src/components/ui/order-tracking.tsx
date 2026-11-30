"use client";

import { useEffect, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cable, Check, Copy, FastForward, Headphones, MessageCircle, Phone, PhoneOff, RotateCcw, Star, Watch } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TrackingStep {
  label: string;
  location: string;
  time: string;
  expected: string;
  status: string;
}

export interface TrackingProduct {
  name: string;
  icon: ComponentType<{ className?: string }>;
  tile: string;
}

export interface OrderTrackingCourier {
  name: string;
  role: string;
  avatar: string;
  rating: number;
}

export interface OrderTrackingProps {
  orderNumber?: string;
  placedOn?: string;
  total?: string;
  products?: TrackingProduct[];
  steps?: TrackingStep[];
  initialStep?: number;
  /** Omit to hide the courier row (real orders have no courier data). */
  courier?: OrderTrackingCourier;
  /** Show the "Simulate next step" demo button. Default true; pass false for real orders. */
  simulate?: boolean;
  /** Overrides the computed ETA block, e.g. a real estimated delivery date. */
  etaOverride?: { label: string; value: string };
  className?: string;
}

const DEFAULT_PRODUCTS: TrackingProduct[] = [
  {
    name: "Studio headphones",
    icon: Headphones,
    tile: "from-violet-100 to-violet-50 text-violet-600",
  },
  {
    name: "Leather watch strap",
    icon: Watch,
    tile: "from-amber-100 to-amber-50 text-amber-600",
  },
  {
    name: "Braided USB-C cable",
    icon: Cable,
    tile: "from-sky-100 to-sky-50 text-sky-600",
  },
];

const DEFAULT_STEPS: TrackingStep[] = [
  { label: "Ordered", location: "Paid with Visa •• 4242", time: "Nov 24, 9:12 AM", expected: "", status: "Confirmed" },
  { label: "Packed", location: "Fulfillment center, Reno NV", time: "Nov 25, 2:40 PM", expected: "Nov 25", status: "Packed" },
  { label: "Shipped", location: "Sacramento hub, CA", time: "Nov 26, 7:05 AM", expected: "Nov 26", status: "In transit" },
  { label: "Out for delivery", location: "San Francisco, CA", time: "Today, 8:31 AM", expected: "Today", status: "Out for delivery" },
  { label: "Delivered", location: "Front door · signed by M. Chen", time: "Today, 2:14 PM", expected: "By 6:00 PM", status: "Delivered" },
];

const ROW = 38;

export function OrderTracking({
  orderNumber = "A-48213",
  placedOn = "Placed Nov 24",
  total = "$412.00",
  products = DEFAULT_PRODUCTS,
  steps = DEFAULT_STEPS,
  initialStep = 2,
  courier,
  simulate = true,
  etaOverride,
  className,
}: OrderTrackingProps) {
  const [current, setCurrent] = useState(Math.min(initialStep, steps.length - 1));
  const [copied, setCopied] = useState(false);
  const last = steps.length - 1;
  const delivered = current === last;

  useEffect(() => setCurrent(Math.min(initialStep, steps.length - 1)), [initialStep, steps.length]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);

  const [calling, setCalling] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [chat, setChat] = useState<"idle" | "typing" | "reply">("idle");

  useEffect(() => {
    if (!calling) return;
    setSeconds(0);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [calling]);

  useEffect(() => {
    if (chat !== "typing") return;
    const t = setTimeout(() => setChat("reply"), 1100);
    return () => clearTimeout(t);
  }, [chat]);

  const courierLine = !courier
    ? ""
    : calling
      ? `Calling · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
      : chat === "typing"
        ? `${courier.name.split(" ")[0]} is typing…`
        : chat === "reply"
          ? delivered
            ? "“Left it at the front door, enjoy!”"
            : "“Running about 10 min early today!”"
          : courier.role;

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(`#${orderNumber}`);
    } catch {
      /* clipboard may be unavailable in sandboxed previews */
    }
    setCopied(true);
  };

  const eta =
    etaOverride ??
    (delivered
      ? { label: "Delivered", value: steps[last]!.time.replace(/^Today, /, "Today · ") }
      : current >= last - 1
        ? { label: "Arriving", value: `Today, ${steps[last]!.expected.charAt(0).toLowerCase()}${steps[last]!.expected.slice(1)}` }
        : { label: "Estimated delivery", value: "Fri, Nov 29" });

  const statusTone = delivered
    ? "bg-emerald-500/10 text-emerald-600"
    : current >= last - 1
      ? "bg-amber-500/10 text-amber-600"
      : "bg-sky-500/10 text-sky-600";

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-semibold tracking-tight text-foreground">Order #{orderNumber}</h3>
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? "Order number copied" : "Copy order number"}
              className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
          <p className="text-xs text-muted-foreground">{placedOn}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={steps[current]!.status}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", statusTone)}
          >
            <span className="relative flex h-1.5 w-1.5">
              {!delivered && <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />}
              <span className="relative h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            {steps[current]!.status}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Products + ETA */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-border bg-foreground/5 p-2">
        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-2">
            {products.slice(0, 3).map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.span
                  key={p.name}
                  title={p.name}
                  whileHover={{ y: -3, zIndex: 10 }}
                  style={{ zIndex: 3 - i }}
                  className={cn(
                    "relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ring-2 ring-card",
                    p.tile,
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </motion.span>
              );
            })}
          </div>
          <div>
            <p className="text-xs font-medium text-foreground">
              {products.length} item{products.length === 1 ? "" : "s"}
            </p>
            <p className="text-[11px] tabular-nums text-muted-foreground">{total}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-muted-foreground">{eta.label}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={eta.value}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "text-sm font-semibold tracking-tight",
                delivered ? "text-emerald-600" : "text-foreground",
              )}
            >
              {eta.value}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Tracking</p>
        {simulate && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrent((c) => (c >= last ? 0 : c + 1))}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {delivered ? <RotateCcw className="h-3 w-3" /> : <FastForward className="h-3 w-3" />}
            {delivered ? "Replay" : "Simulate next step"}
          </motion.button>
        )}
      </div>

      <ol className="relative mt-1" aria-label="Shipment progress">
        <span
          aria-hidden
          className="absolute left-[9px] w-0.5 rounded-full bg-foreground/10"
          style={{ top: ROW / 2, height: last * ROW }}
        />
        <motion.span
          aria-hidden
          className="absolute left-[9px] w-0.5 origin-top rounded-full bg-gradient-to-b from-emerald-400 to-emerald-500"
          style={{ top: ROW / 2 }}
          initial={false}
          animate={{ height: current * ROW }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
        />
        {steps.map((s, i) => {
          const done = i < current || delivered;
          const isCurrent = i === current && !delivered;
          return (
            <li
              key={s.label}
              style={{ height: ROW }}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex items-center gap-3"
            >
              <span className="relative grid h-5 w-5 shrink-0 place-items-center">
                {isCurrent && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-sky-400/40"
                    animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <motion.span
                  initial={false}
                  animate={{ scale: isCurrent ? 1 : done ? 1 : 0.6 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24, delay: done || isCurrent ? 0.15 : 0 }}
                  className={cn(
                    "relative grid h-5 w-5 place-items-center rounded-full border-2 transition-colors duration-300",
                    done
                      ? "border-emerald-500 bg-emerald-500/100"
                      : isCurrent
                        ? "border-sky-500 bg-card"
                        : "border-border bg-card",
                  )}
                >
                  {done && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />}
                  {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-sky-500/100" />}
                </motion.span>
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "truncate text-[13px] font-medium leading-tight transition-colors",
                    done || isCurrent ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {s.label}
                </p>
                <p className="truncate text-[11px] leading-tight text-muted-foreground">
                  {done || isCurrent ? s.location : "Pending"}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 text-right text-[11px] tabular-nums",
                  done || isCurrent ? "text-muted-foreground" : "text-muted-foreground/50",
                )}
              >
                {done || isCurrent ? s.time : s.expected}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Courier */}
      {courier && (
        <div className="mt-3 flex items-center gap-3 border-t border-border pt-3">
          <img src={courier.avatar} alt={courier.name} className="h-9 w-9 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-medium text-foreground">
              {courier.name}
              <span className="flex items-center gap-0.5 text-[11px] font-normal text-muted-foreground">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {courier.rating.toFixed(1)}
              </span>
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={calling ? "call" : chat === "reply" ? `reply-${delivered}` : chat}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                aria-live="polite"
                className={cn(
                  "truncate text-[11px] tabular-nums",
                  calling
                    ? "text-emerald-600"
                    : chat === "reply"
                      ? "text-foreground/80"
                      : "text-muted-foreground",
                )}
              >
                {courierLine}
              </motion.p>
            </AnimatePresence>
          </div>
          <button
            type="button"
            aria-label={`Message ${courier.name}`}
            aria-pressed={chat !== "idle"}
            onClick={() => {
              setCalling(false);
              setChat((c) => (c === "idle" ? "typing" : "idle"));
            }}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              chat !== "idle"
                ? "border-sky-500/30 bg-sky-500/10 text-sky-600"
                : "border-border text-foreground/80 hover:bg-foreground/10",
            )}
          >
            <MessageCircle className="h-4 w-4" />
          </button>
          <motion.button
            type="button"
            aria-label={calling ? `End call with ${courier.name}` : `Call ${courier.name}`}
            aria-pressed={calling}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              setChat("idle");
              setCalling((c) => !c);
            }}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
              calling
                ? "bg-rose-500 text-white hover:bg-rose-600 focus-visible:ring-rose-400/50"
                : "bg-foreground text-background hover:bg-foreground/90 focus-visible:ring-ring/40",
            )}
          >
            {calling ? <PhoneOff className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
          </motion.button>
        </div>
      )}
    </div>
  );
}

export default OrderTracking;

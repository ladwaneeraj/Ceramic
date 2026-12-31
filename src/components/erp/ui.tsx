"use client";

import { createPortal } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";
import { X, Search, Inbox } from "lucide-react";
import { inr } from "@/lib/erp/format";

/* ------------------------------------------------------------------ */
/* Layout                                                             */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="erp-h text-[1.75rem]">{title}</h1>
        {subtitle ? <p className="erp-muted mt-1 text-sm">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  children,
  className = "",
  pad = true,
}: {
  children: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  return <div className={`erp-card ${pad ? "erp-pad" : ""} ${className}`}>{children}</div>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold tracking-tight">{children}</h2>
      {right}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat tile                                                          */
/* ------------------------------------------------------------------ */

export function StatCard({
  label,
  value,
  sub,
  trend,
  icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  trend?: { dir: "up" | "down"; value: string };
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="erp-card erp-pad">
      <div className="flex items-start justify-between">
        <span className="erp-eyebrow">{label}</span>
        {icon ? (
          <span style={{ color: accent ? "var(--accent)" : "var(--faint)" }}>{icon}</span>
        ) : null}
      </div>
      <div className="erp-num mt-3 text-[1.65rem] font-semibold leading-none tracking-tight">
        {value}
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {trend ? (
          <span style={{ color: trend.dir === "up" ? "var(--ok)" : "var(--bad)" }}>
            {trend.dir === "up" ? "▲" : "▼"} {trend.value}
          </span>
        ) : null}
        {sub ? <span className="erp-faint">{sub}</span> : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Badges                                                             */
/* ------------------------------------------------------------------ */

export type Tone = "ok" | "warn" | "bad" | "info" | "neutral";

export function Badge({ tone = "neutral", children, dot = true }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`erp-badge erp-${tone}`}>
      {dot ? <span className="dot" /> : null}
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  Paid: "ok", Delivered: "ok", Approved: "ok", Won: "ok", Received: "ok", Converted: "ok",
  Partial: "warn", "Follow-up": "warn", Dispatched: "info", Sent: "info", Quoted: "info", Scheduled: "info", Ordered: "info",
  Unpaid: "bad", Failed: "bad", Rejected: "bad", Lost: "bad",
  Draft: "neutral", New: "neutral",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? "neutral"}>{status}</Badge>;
}

export function Money({ value, className = "" }: { value: number; className?: string }) {
  return <span className={`erp-num ${className}`}>{inr(value)}</span>;
}

/* ------------------------------------------------------------------ */
/* Buttons & fields                                                   */
/* ------------------------------------------------------------------ */

type BtnVariant = "primary" | "ghost" | "soft";
export function Btn({
  variant = "ghost",
  sm,
  className = "",
  children,
  ...rest
}: { variant?: BtnVariant; sm?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`erp-btn erp-btn-${variant} ${sm ? "erp-btn-sm" : ""} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="erp-label">{label}</span>
      {children}
    </label>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
      <input
        className="erp-input pl-8"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="erp-seg">
      {options.map((o) => (
        <button key={o.value} data-active={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DataTable                                                          */
/* ------------------------------------------------------------------ */

export type Column<R> = {
  key: string;
  label: string;
  render: (row: R) => ReactNode;
  align?: "left" | "right" | "center";
  className?: string;
};

export function DataTable<R>({
  columns,
  rows,
  getKey,
  onRowClick,
  empty = "Nothing here yet.",
}: {
  columns: Column<R>[];
  rows: R[];
  getKey: (row: R) => string;
  onRowClick?: (row: R) => void;
  empty?: string;
}) {
  if (rows.length === 0) return <EmptyState title={empty} />;
  return (
    <div className="erp-scroll overflow-x-auto">
      <table className="erp-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} style={{ textAlign: c.align ?? "left" }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={getKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={{ cursor: onRowClick ? "pointer" : "default" }}
            >
              {columns.map((c) => (
                <td key={c.key} style={{ textAlign: c.align ?? "left" }} className={c.className}>
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({
  title,
  note,
  action,
  icon,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div style={{ color: "var(--faint)" }}>{icon ?? <Inbox size={28} strokeWidth={1.4} />}</div>
      <p className="mt-3 text-sm font-medium">{title}</p>
      {note ? <p className="erp-faint mt-1 max-w-sm text-xs">{note}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overlays                                                           */
/* ------------------------------------------------------------------ */

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function useEsc(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.documentElement.style.overflow = "";
    };
  }, [open, onClose]);
}

export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const mounted = useMounted();
  useEsc(open, onClose);
  if (!mounted || !open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className="erp-drawer-panel erp-scroll relative flex h-full w-full flex-col overflow-y-auto bg-[var(--panel)]"
        style={{ maxWidth: wide ? 760 : 520 }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--line)] bg-[var(--panel)] px-5 py-4">
          <div className="text-sm font-semibold">{title}</div>
          <button onClick={onClose} className="erp-btn erp-btn-soft erp-btn-sm" aria-label="Close">
            <X size={15} />
          </button>
        </div>
        <div className="flex-1 px-5 py-5">{children}</div>
        {footer ? (
          <div className="sticky bottom-0 border-t border-[var(--line)] bg-[var(--panel)] px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const mounted = useMounted();
  useEsc(open, onClose);
  if (!mounted || !open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className="erp-fade relative flex max-h-[88svh] w-full flex-col overflow-hidden rounded-[var(--r)] bg-[var(--panel)]"
        style={{ maxWidth: 520, boxShadow: "var(--shadow-pop)" }}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <div className="text-sm font-semibold">{title}</div>
          <button onClick={onClose} className="erp-btn erp-btn-soft erp-btn-sm" aria-label="Close">
            <X size={15} />
          </button>
        </div>
        <div className="erp-scroll overflow-y-auto px-5 py-5">{children}</div>
        {footer ? <div className="border-t border-[var(--line)] px-5 py-3">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Bits                                                               */
/* ------------------------------------------------------------------ */

export function Avatar({ initials, size = 34 }: { initials: string; size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        background: "var(--color-espresso)",
        color: "var(--color-ivory)",
      }}
    >
      {initials}
    </span>
  );
}

export function KeyVal({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <span className="erp-faint text-xs">{k}</span>
      <span className="text-right text-sm">{v}</span>
    </div>
  );
}

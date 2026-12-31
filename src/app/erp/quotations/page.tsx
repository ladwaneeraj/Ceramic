"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Printer, MessageCircle, ArrowRight, IndianRupee } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Quotation, Invoice, Payment } from "@/lib/erp/types";
import {
  PageHeader, Card, DataTable, Drawer, Modal, Segmented, SearchInput, Btn, Field,
  Money, StatusBadge, KeyVal, SectionTitle, type Column,
} from "@/components/erp/ui";
import { byId, customerName, quoteTotal, invoicePaid, invoiceDue } from "@/lib/erp/metrics";
import { totals } from "@/lib/erp/calc";
import { inr, fmtDate, todayISO } from "@/lib/erp/format";
import { openDocument, quotationInner, invoiceInner } from "@/lib/erp/print";

export default function QuotationsPage() {
  const { data, hydrated, act } = useErp();
  const [tab, setTab] = useState<"quotes" | "invoices">("quotes");
  if (!hydrated) return null;

  return (
    <div className="erp-fade">
      <PageHeader
        title="Quotations & Billing"
        subtitle="Build quotations with live area and wastage maths, convert to orders, and track payments."
        actions={
          <>
            <Segmented value={tab} onChange={setTab} options={[{ value: "quotes", label: "Quotations" }, { value: "invoices", label: "Invoices" }]} />
            <Link href="/erp/quotations/new" className="erp-btn erp-btn-primary"><Plus size={15} /> New quotation</Link>
          </>
        }
      />
      {tab === "quotes" ? <Quotes /> : <Invoices />}
    </div>
  );

  function Quotes() {
    const [q, setQ] = useState("");
    const [status, setStatus] = useState("All");
    const [sel, setSel] = useState<Quotation | null>(null);
    const statuses = ["All", "Draft", "Sent", "Approved", "Converted", "Rejected"];

    const rows = useMemo(() => {
      const t = q.toLowerCase();
      return data.quotations.filter((x) => {
        if (status !== "All" && x.status !== status) return false;
        return !t || x.number.toLowerCase().includes(t) || customerName(data, x.customerId).toLowerCase().includes(t);
      });
    }, [q, status]);

    const cols: Column<Quotation>[] = [
      { key: "num", label: "Number", render: (x) => <span className="font-medium">{x.number}</span> },
      { key: "cust", label: "Customer", render: (x) => customerName(data, x.customerId) },
      { key: "date", label: "Date", render: (x) => <span className="erp-faint">{fmtDate(x.date)}</span> },
      { key: "lines", label: "Items", align: "right", render: (x) => <span className="erp-num">{x.lines.length}</span> },
      { key: "total", label: "Total", align: "right", render: (x) => <Money value={quoteTotal(data, x.id)} className="font-medium" /> },
      { key: "status", label: "Status", render: (x) => <StatusBadge status={x.status} /> },
    ];

    return (
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <div className="w-full sm:w-64"><SearchInput value={q} onChange={setQ} placeholder="Search quotations…" /></div>
          <select className="erp-select w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
          <span className="erp-faint ml-auto text-xs">{rows.length} quotations</span>
        </div>
        <DataTable columns={cols} rows={rows} getKey={(x) => x.id} onRowClick={setSel} empty="No quotations match." />
        <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.number ?? ""} wide>
          {sel ? <QuoteDetail q={sel} onClose={() => setSel(null)} /> : null}
        </Drawer>
      </Card>
    );
  }

  function QuoteDetail({ q, onClose }: { q: Quotation; onClose: () => void }) {
    const cust = byId(data.customers, q.customerId);
    const t = totals(q.lines.map((l) => l.boxes * l.rate), q.discountPct, q.gstPct);

    const setStatus = (s: Quotation["status"], msg: string) =>
      act((d) => { const x = d.quotations.find((z) => z.id === q.id); if (x) x.status = s; }, msg);

    const convert = () => {
      act((d) => {
        const x = d.quotations.find((z) => z.id === q.id);
        if (!x) return;
        x.status = "Converted";
        d.invoices.unshift({
          id: "inv" + Date.now(),
          number: `INV-${todayISO().slice(0, 4)}-${String(d.invoices.length + 1).padStart(4, "0")}`,
          quotationId: q.id,
          customerId: q.customerId,
          date: todayISO(),
          amount: Math.round(t.grandTotal),
          status: "Unpaid",
          dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
          payments: [],
        });
      }, `Converted ${q.number} to an invoice`);
      onClose();
    };

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <StatusBadge status={q.status} />
          <div className="flex gap-2">
            <Btn sm onClick={() => openDocument(q.number, quotationInner(data, q))}><Printer size={14} /> Print / PDF</Btn>
            <Link href={`/erp/whatsapp?doc=${q.id}`} className="erp-btn erp-btn-soft erp-btn-sm"><MessageCircle size={14} /> WhatsApp</Link>
          </div>
        </div>

        <div className="rounded-[var(--r)] bg-[var(--panel-2)] p-4">
          <KeyVal k="Customer" v={cust?.name} />
          <KeyVal k="Phone" v={cust?.phone} />
          <KeyVal k="City" v={cust?.city} />
          <KeyVal k="Date" v={fmtDate(q.date)} />
        </div>

        <div>
          <SectionTitle>Line items</SectionTitle>
          <div className="space-y-2">
            {q.lines.map((l, i) => {
              const p = byId(data.products, l.productId);
              return (
                <div key={i} className="flex items-center justify-between gap-3 rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p?.name}</p>
                    <p className="erp-faint text-xs">{l.room || p?.size} · {l.length}×{l.width} {l.unit} · {l.boxes} boxes @ {inr(l.rate)}</p>
                  </div>
                  <Money value={l.boxes * l.rate} className="font-medium" />
                </div>
              );
            })}
          </div>
        </div>

        <div className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
          <Row k="Subtotal" v={inr(t.subtotal)} />
          {q.discountPct ? <Row k={`Discount (${q.discountPct}%)`} v={`− ${inr(t.discount)}`} /> : null}
          <Row k={`GST (${q.gstPct}%)`} v={inr(t.gst)} />
          <div className="flex items-center justify-between border-t border-[var(--line-strong)] pt-2 font-semibold"><span>Total</span><Money value={t.grandTotal} className="text-lg" /></div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
          {q.status === "Draft" ? <Btn onClick={() => setStatus("Sent", `Sent ${q.number}`)}>Mark sent</Btn> : null}
          {(q.status === "Sent" || q.status === "Draft") ? <Btn onClick={() => setStatus("Approved", `${q.number} approved`)}>Mark approved</Btn> : null}
          {q.status !== "Converted" && q.status !== "Rejected" ? <Btn variant="primary" onClick={convert}>Convert to order <ArrowRight size={14} /></Btn> : null}
          {q.status === "Converted" ? <span className="erp-faint self-center text-sm">Converted to an invoice.</span> : null}
        </div>
      </div>
    );
  }

  function Invoices() {
    const [q, setQ] = useState("");
    const [sel, setSel] = useState<Invoice | null>(null);
    const [pay, setPay] = useState<Invoice | null>(null);
    const rows = data.invoices.filter((x) => { const t = q.toLowerCase(); return !t || x.number.toLowerCase().includes(t) || customerName(data, x.customerId).toLowerCase().includes(t); });

    const cols: Column<Invoice>[] = [
      { key: "num", label: "Number", render: (x) => <span className="font-medium">{x.number}</span> },
      { key: "cust", label: "Customer", render: (x) => customerName(data, x.customerId) },
      { key: "date", label: "Date", render: (x) => <span className="erp-faint">{fmtDate(x.date)}</span> },
      { key: "amt", label: "Amount", align: "right", render: (x) => <Money value={x.amount} /> },
      { key: "due", label: "Balance", align: "right", render: (x) => <span style={{ color: invoiceDue(x) ? "var(--bad)" : "var(--ok)" }} className="erp-num font-medium">{inr(invoiceDue(x))}</span> },
      { key: "status", label: "Status", render: (x) => <StatusBadge status={x.status} /> },
    ];

    return (
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <div className="w-full sm:w-64"><SearchInput value={q} onChange={setQ} placeholder="Search invoices…" /></div>
          <span className="erp-faint ml-auto text-xs">Outstanding {inr(data.invoices.reduce((s, i) => s + invoiceDue(i), 0))}</span>
        </div>
        <DataTable columns={cols} rows={rows} getKey={(x) => x.id} onRowClick={setSel} empty="No invoices yet." />

        <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.number ?? ""}>
          {sel ? <InvoiceDetail inv={sel} onPay={() => { setPay(sel); }} /> : null}
        </Drawer>
        {pay ? <PaymentModal inv={pay} onClose={() => setPay(null)} /> : null}
      </Card>
    );
  }

  function InvoiceDetail({ inv, onPay }: { inv: Invoice; onPay: () => void }) {
    const cust = byId(data.customers, inv.customerId);
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <StatusBadge status={inv.status} />
          <Btn sm onClick={() => openDocument(inv.number, invoiceInner(data, inv))}><Printer size={14} /> Print / PDF</Btn>
        </div>
        <div className="rounded-[var(--r)] bg-[var(--panel-2)] p-4">
          <KeyVal k="Customer" v={cust?.name} />
          <KeyVal k="Invoice total" v={inr(inv.amount)} />
          <KeyVal k="Paid" v={inr(invoicePaid(inv))} />
          <KeyVal k="Balance due" v={<span style={{ color: invoiceDue(inv) ? "var(--bad)" : "var(--ok)" }}>{inr(invoiceDue(inv))}</span>} />
          <KeyVal k="Due date" v={fmtDate(inv.dueDate)} />
        </div>
        <div>
          <SectionTitle>Payments</SectionTitle>
          {inv.payments.length ? (
            <ul className="space-y-2">
              {inv.payments.map((p, i) => (
                <li key={i} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2 text-sm">
                  <span>{fmtDate(p.date)} · {p.mode}</span><Money value={p.amount} className="font-medium" />
                </li>
              ))}
            </ul>
          ) : <p className="erp-faint text-sm">No payments recorded.</p>}
        </div>
        {invoiceDue(inv) > 0 ? <Btn variant="primary" onClick={onPay}><IndianRupee size={14} /> Record payment</Btn> : null}
      </div>
    );
  }

  function PaymentModal({ inv, onClose }: { inv: Invoice; onClose: () => void }) {
    const [amount, setAmount] = useState(invoiceDue(inv));
    const [mode, setMode] = useState<Payment["mode"]>("UPI");
    const submit = () => {
      act((d) => {
        const x = d.invoices.find((z) => z.id === inv.id);
        if (!x) return;
        x.payments.push({ date: todayISO(), amount, mode });
        const paid = x.payments.reduce((s, p) => s + p.amount, 0);
        x.status = paid >= x.amount ? "Paid" : paid > 0 ? "Partial" : "Unpaid";
      }, `Recorded ${inr(amount)} payment on ${inv.number}`);
      onClose();
    };
    return (
      <Modal open onClose={onClose} title={`Record payment · ${inv.number}`}
        footer={<div className="flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" disabled={amount <= 0} onClick={submit}>Save payment</Btn></div>}>
        <p className="erp-muted mb-4 text-sm">Balance due {inr(invoiceDue(inv))}</p>
        <div className="space-y-3">
          <Field label="Amount"><input type="number" className="erp-input" value={amount} onChange={(e) => setAmount(Math.max(0, +e.target.value))} /></Field>
          <Field label="Mode"><select className="erp-select" value={mode} onChange={(e) => setMode(e.target.value as Payment["mode"])}>{["UPI", "Cash", "Bank", "Cheque"].map((m) => <option key={m}>{m}</option>)}</select></Field>
        </div>
      </Modal>
    );
  }
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex items-center justify-between"><span className="erp-muted">{k}</span><span className="erp-num">{v}</span></div>;
}

"use client";

import { useState } from "react";
import { UserRound, LogOut, CheckCircle2, Truck, FileText, Heart, Info } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Customer, Delivery } from "@/lib/erp/types";
import { PageHeader, Card, Btn, Badge, StatusBadge, Money, SectionTitle, Avatar, KeyVal } from "@/components/erp/ui";
import { ProductThumb } from "@/components/erp/product-thumb";
import { byId, quoteTotal, invoicePaid, invoiceDue } from "@/lib/erp/metrics";
import { inr, fmtDate } from "@/lib/erp/format";

const STEPS: Delivery["status"][] = ["Scheduled", "Dispatched", "Delivered"];

export default function PortalPage() {
  const { data, hydrated, act } = useErp();
  const [customerId, setCustomerId] = useState<string | null>(null);
  if (!hydrated) return null;

  const cust = customerId ? byId(data.customers, customerId) : null;

  if (!cust) {
    return (
      <div className="erp-fade">
        <PageHeader title="Customer Portal" subtitle="How your customers see their own quotations, orders and deliveries." />
        <div className="mb-4 flex items-start gap-2 rounded-[var(--r)] p-3 text-xs" style={{ background: "var(--info-bg)", color: "var(--info)" }}>
          <Info size={15} className="mt-0.5 shrink-0" /><span>Simulated login — choose a customer to preview their portal. No real authentication.</span>
        </div>
        <Card>
          <SectionTitle>Log in as a customer</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {data.customers.map((c) => (
              <button key={c.id} onClick={() => setCustomerId(c.id)} className="flex items-center gap-3 rounded-[var(--r)] border border-[var(--line)] p-3 text-left transition hover:bg-[var(--panel-2)]">
                <Avatar initials={c.name.slice(0, 2).toUpperCase()} />
                <span className="min-w-0"><span className="block truncate text-sm font-medium">{c.name}</span><span className="erp-faint block text-xs">{c.city} · {c.type}</span></span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  const quotes = data.quotations.filter((q) => q.customerId === cust.id);
  const invoices = data.invoices.filter((i) => i.customerId === cust.id);
  const deliveries = data.deliveries.filter((d) => d.customerId === cust.id);
  const favs = cust.favorites.map((id) => byId(data.products, id)).filter(Boolean);

  const approve = (qId: string) => act((d) => { const x = d.quotations.find((z) => z.id === qId); if (x) x.status = "Approved"; }, `${cust.name} approved a quotation via the portal`);

  return (
    <div className="erp-fade">
      <div className="mb-5 flex items-center justify-between rounded-[var(--r)] bg-[var(--color-espresso)] px-5 py-4 text-[var(--color-ivory)]">
        <div className="flex items-center gap-3">
          <Avatar initials={cust.name.slice(0, 2).toUpperCase()} size={40} />
          <div><p className="font-semibold">{cust.name}</p><p className="text-xs opacity-75">{cust.city} · My Ceramic Studio account</p></div>
        </div>
        <button onClick={() => setCustomerId(null)} className="erp-btn erp-btn-sm" style={{ background: "rgba(255,255,255,0.15)", color: "#fff" }}><LogOut size={14} /> Log out</button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Quotations */}
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><FileText size={15} /> My quotations</span></SectionTitle>
          <div className="space-y-2">
            {quotes.map((q) => (
              <div key={q.id} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2.5 text-sm">
                <div><p className="font-medium">{q.number}</p><p className="erp-faint text-xs">{fmtDate(q.date)} · {q.lines.length} items</p></div>
                <div className="flex items-center gap-2">
                  <Money value={quoteTotal(data, q.id)} className="font-medium" />
                  {q.status === "Sent" ? <Btn sm variant="primary" onClick={() => approve(q.id)}><CheckCircle2 size={13} /> Approve</Btn> : <StatusBadge status={q.status} />}
                </div>
              </div>
            ))}
            {quotes.length === 0 ? <p className="erp-faint text-sm">No quotations yet.</p> : null}
          </div>
        </Card>

        {/* Invoices */}
        <Card>
          <SectionTitle>My invoices & payments</SectionTitle>
          <div className="space-y-2">
            {invoices.map((inv) => (
              <div key={inv.id} className="rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2.5 text-sm">
                <div className="flex items-center justify-between"><span className="font-medium">{inv.number}</span><StatusBadge status={inv.status} /></div>
                <div className="erp-faint mt-1 flex justify-between text-xs"><span>Total {inr(inv.amount)} · Paid {inr(invoicePaid(inv))}</span><span style={{ color: invoiceDue(inv) ? "var(--bad)" : "var(--ok)" }}>Due {inr(invoiceDue(inv))}</span></div>
              </div>
            ))}
            {invoices.length === 0 ? <p className="erp-faint text-sm">No invoices yet.</p> : null}
          </div>
        </Card>

        {/* Orders / delivery tracking */}
        <Card className="lg:col-span-2">
          <SectionTitle><span className="inline-flex items-center gap-2"><Truck size={15} /> Track my orders</span></SectionTitle>
          {deliveries.length ? (
            <div className="space-y-4">
              {deliveries.map((d) => {
                const stepIdx = d.status === "Failed" ? 0 : STEPS.indexOf(d.status);
                return (
                  <div key={d.id} className="rounded-[var(--r)] border border-[var(--line)] p-4">
                    <div className="mb-3 flex items-center justify-between"><span className="text-sm font-medium">{d.ref}</span><StatusBadge status={d.status} /></div>
                    <div className="flex items-center">
                      {STEPS.map((s, i) => (
                        <div key={s} className="flex flex-1 items-center last:flex-none">
                          <div className="flex flex-col items-center">
                            <span className="grid h-7 w-7 place-items-center rounded-full text-xs" style={{ background: i <= stepIdx ? "var(--ok)" : "var(--panel-3)", color: i <= stepIdx ? "#fff" : "var(--faint)" }}>{i < stepIdx || d.status === "Delivered" ? "✓" : i + 1}</span>
                            <span className="erp-faint mt-1 text-[0.6rem]">{s}</span>
                          </div>
                          {i < STEPS.length - 1 ? <div className="mx-1 h-0.5 flex-1" style={{ background: i < stepIdx ? "var(--ok)" : "var(--line-strong)" }} /> : null}
                        </div>
                      ))}
                    </div>
                    <p className="erp-faint mt-3 text-xs">{fmtDate(d.date)} · {d.slot} · {d.boxes} boxes{d.failReason ? ` · ${d.failReason}` : ""}</p>
                  </div>
                );
              })}
            </div>
          ) : <p className="erp-faint text-sm">No active orders.</p>}
        </Card>

        {/* Saved products */}
        {favs.length ? (
          <Card className="lg:col-span-2">
            <SectionTitle><span className="inline-flex items-center gap-2"><Heart size={15} /> My saved tiles</span></SectionTitle>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {favs.map((p) => p ? (
                <div key={p.id}><ProductThumb product={p} ratio="1/1" sizes="120px" /><p className="mt-1 truncate text-xs">{p.name}</p><Money value={p.pricePerBox} className="erp-faint text-[0.65rem]" /></div>
              ) : null)}
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

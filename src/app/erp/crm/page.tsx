"use client";

import { useMemo, useState } from "react";
import { Plus, CalendarClock, TrendingUp, BadgeCheck, Sparkles } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Enquiry } from "@/lib/erp/types";
import {
  PageHeader, Card, Modal, Segmented, Btn, Field, Badge, StatusBadge, Money, SectionTitle,
} from "@/components/erp/ui";
import { ProductThumb } from "@/components/erp/product-thumb";
import { byId, customerName, quoteTotal } from "@/lib/erp/metrics";
import { users } from "@/lib/erp/seed";
import { fmtDate, relative, todayISO, inr } from "@/lib/erp/format";

const PIPELINE: Enquiry["status"][] = ["New", "Follow-up", "Quoted", "Won", "Lost"];

export default function CrmPage() {
  const { data, hydrated, act } = useErp();
  const [tab, setTab] = useState<"pipeline" | "followups" | "intel">("pipeline");
  const [add, setAdd] = useState(false);
  if (!hydrated) return null;

  const move = (e: Enquiry, status: Enquiry["status"]) => {
    const lostReason = status === "Lost" ? window.prompt("Reason for losing this enquiry?", "Chose a cheaper supplier") ?? undefined : undefined;
    act((d) => {
      const x = d.enquiries.find((z) => z.id === e.id);
      if (!x) return;
      x.status = status;
      if (lostReason) x.lostReason = lostReason;
    }, `Enquiry for ${customerName(data, e.customerId)} → ${status}`);
  };

  return (
    <div className="erp-fade">
      <PageHeader title="Sales CRM" subtitle="Pipeline, follow-ups, discount approvals and salesperson performance."
        actions={<>
          <Segmented value={tab} onChange={setTab} options={[{ value: "pipeline", label: "Pipeline" }, { value: "followups", label: "Follow-ups" }, { value: "intel", label: "Intelligence" }]} />
          <Btn variant="primary" onClick={() => setAdd(true)}><Plus size={15} /> New enquiry</Btn>
        </>} />

      {tab === "pipeline" ? (
        <div className="erp-scroll flex gap-3 overflow-x-auto pb-2">
          {PIPELINE.map((status) => {
            const items = data.enquiries.filter((e) => e.status === status);
            return (
              <div key={status} className="w-64 shrink-0">
                <div className="mb-2 flex items-center justify-between px-1">
                  <StatusBadge status={status} />
                  <span className="erp-faint text-xs">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((e) => (
                    <Card key={e.id} className="!p-3">
                      <p className="text-sm font-medium">{customerName(data, e.customerId)}</p>
                      <p className="erp-faint text-xs">{e.interest} · {e.source}</p>
                      {e.lostReason ? <p className="mt-1 text-xs" style={{ color: "var(--bad)" }}>{e.lostReason}</p> : null}
                      <p className="erp-faint mt-1 text-[0.65rem]">{fmtDate(e.date)}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {PIPELINE.filter((s) => s !== status).map((s) => (
                          <button key={s} onClick={() => move(e, s)} className="erp-badge erp-neutral hover:bg-[var(--panel-3)]">→ {s}</button>
                        ))}
                      </div>
                    </Card>
                  ))}
                  {items.length === 0 ? <p className="erp-faint px-1 text-xs">Empty</p> : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {tab === "followups" ? <FollowUps onMove={move} /> : null}
      {tab === "intel" ? <Intelligence /> : null}

      <NewEnquiry open={add} onClose={() => setAdd(false)} />
    </div>
  );

  function FollowUps({ onMove }: { onMove: (e: Enquiry, s: Enquiry["status"]) => void }) {
    const due = data.enquiries.filter((e) => e.followUpOn).sort((a, b) => (a.followUpOn! < b.followUpOn! ? -1 : 1));
    const open = data.enquiries.filter((e) => e.status === "New" || e.status === "Follow-up");
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><CalendarClock size={15} /> Scheduled follow-ups</span></SectionTitle>
          <div className="space-y-2">
            {due.map((e) => {
              const overdue = e.followUpOn! < todayISO();
              return (
                <div key={e.id} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{customerName(data, e.customerId)}</p>
                    <p className="erp-faint text-xs">{e.interest}</p>
                  </div>
                  <div className="text-right">
                    <Badge tone={overdue ? "bad" : "warn"}>{relative(e.followUpOn!)}</Badge>
                    <div className="mt-1 flex justify-end gap-1">
                      <button className="erp-faint text-xs underline" onClick={() => onMove(e, "Won")}>Won</button>
                      <button className="erp-faint text-xs underline" onClick={() => onMove(e, "Lost")}>Lost</button>
                    </div>
                  </div>
                </div>
              );
            })}
            {due.length === 0 ? <p className="erp-faint text-sm">No follow-ups scheduled.</p> : null}
          </div>
        </Card>
        <Card>
          <SectionTitle>Open enquiries ({open.length})</SectionTitle>
          <div className="space-y-2">
            {open.map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2.5 text-sm">
                <div><p className="font-medium">{customerName(data, e.customerId)}</p><p className="erp-faint text-xs">{e.note}</p></div>
                <StatusBadge status={e.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  function Intelligence() {
    // Salesperson performance
    const perf = users.filter((u) => u.role === "sales" || u.role === "admin").map((u) => {
      const quotes = data.quotations.filter((q) => q.salespersonId === u.id);
      const won = quotes.filter((q) => q.status === "Converted" || q.status === "Approved").length;
      const booked = quotes.filter((q) => q.status === "Converted").reduce((s, q) => s + quoteTotal(data, q.id), 0);
      return { u, quotes: quotes.length, won, booked, conv: quotes.length ? Math.round((won / quotes.length) * 100) : 0 };
    });

    // Discount approvals pending
    const pending = data.quotations.filter((q) => q.discountPct >= 7 && (q.status === "Draft" || q.status === "Sent"));

    // Favorites tally + recommendations
    const favTally = new Map<string, number>();
    data.customers.forEach((c) => c.favorites.forEach((id) => favTally.set(id, (favTally.get(id) ?? 0) + 1)));
    const topFav = [...favTally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, n]) => ({ p: byId(data.products, id)!, n })).filter((x) => x.p);
    const recoCat = topFav[0]?.p.category;
    const reco = data.products.filter((p) => p.category === recoCat && !favTally.has(p.id)).slice(0, 4);

    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><TrendingUp size={15} /> Salesperson performance</span></SectionTitle>
          <div className="space-y-3">
            {perf.map((p) => (
              <div key={p.u.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{p.u.name}</span>
                  <span className="erp-faint">{p.quotes} quotes · {p.conv}% won</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--panel-3)]">
                  <div className="h-full rounded-full" style={{ width: `${p.conv}%`, background: "var(--accent)" }} />
                </div>
                <p className="erp-faint mt-1 text-xs">Booked {inr(p.booked)}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><BadgeCheck size={15} /> Discount approvals</span></SectionTitle>
          {pending.length ? (
            <div className="space-y-2">
              {pending.map((q) => (
                <div key={q.id} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2.5 text-sm">
                  <div><p className="font-medium">{q.number}</p><p className="erp-faint text-xs">{customerName(data, q.customerId)} · {q.discountPct}% discount</p></div>
                  <Btn sm variant="primary" onClick={() => act((d) => { const x = d.quotations.find((z) => z.id === q.id); if (x) x.status = "Approved"; }, `Approved ${q.discountPct}% discount on ${q.number}`)}>Approve</Btn>
                </div>
              ))}
            </div>
          ) : <p className="erp-faint text-sm">No discounts awaiting approval.</p>}
        </Card>

        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><Sparkles size={15} /> Most-saved products</span></SectionTitle>
          <div className="grid grid-cols-4 gap-2">
            {topFav.map(({ p, n }) => (
              <div key={p.id}><ProductThumb product={p} ratio="1/1" sizes="120px" /><p className="mt-1 truncate text-xs">{p.name}</p><p className="erp-faint text-[0.65rem]">{n} saves</p></div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle>Recommended to pitch{recoCat ? ` (${recoCat})` : ""}</SectionTitle>
          <div className="grid grid-cols-4 gap-2">
            {reco.map((p) => (
              <div key={p.id}><ProductThumb product={p} ratio="1/1" sizes="120px" /><p className="mt-1 truncate text-xs">{p.name}</p><Money value={p.pricePerBox} className="erp-faint text-[0.65rem]" /></div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  function NewEnquiry({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [customerId, setCustomerId] = useState(data.customers[0]?.id ?? "");
    const [source, setSource] = useState<Enquiry["source"]>("Walk-in");
    const [interest, setInterest] = useState("");
    const submit = () => {
      act((d) => d.enquiries.unshift({
        id: "e" + Date.now(), customerId, date: todayISO(), source, interest: interest || "General enquiry",
        status: "New", assignedTo: "u3", note: "New enquiry logged.",
      }), `New enquiry from ${customerName(data, customerId)}`);
      setInterest(""); onClose();
    };
    return (
      <Modal open={open} onClose={onClose} title="New enquiry"
        footer={<div className="flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={submit}>Log enquiry</Btn></div>}>
        <div className="space-y-3">
          <Field label="Customer"><select className="erp-select" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>{data.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Source"><select className="erp-select" value={source} onChange={(e) => setSource(e.target.value as Enquiry["source"])}>{["Walk-in", "WhatsApp", "Phone", "Referral", "Instagram"].map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Interest"><input className="erp-input" value={interest} onChange={(e) => setInterest(e.target.value)} placeholder="e.g. Kitchen backsplash" /></Field>
        </div>
      </Modal>
    );
  }
}

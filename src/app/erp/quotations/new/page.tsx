"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2, Calculator, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useErp } from "@/lib/erp/store";
import type { QuoteLine, Quotation } from "@/lib/erp/types";
import { PageHeader, Card, Btn, Field, Money, SectionTitle } from "@/components/erp/ui";
import { lineCalc, totals, AREA_PRESETS } from "@/lib/erp/calc";
import { byId } from "@/lib/erp/metrics";
import { inr, todayISO } from "@/lib/erp/format";

type DraftLine = QuoteLine & { auto: boolean };

export default function NewQuotation() {
  const { data, act, hydrated } = useErp();
  const router = useRouter();

  const [customerId, setCustomerId] = useState(data.customers[0]?.id ?? "");
  const [discountPct, setDiscountPct] = useState(0);
  const [gstPct, setGstPct] = useState(18);
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<DraftLine[]>(() => [newLine(data.products[0]?.id ?? "", data)]);

  if (!hydrated) return null;

  function newLineFor(productId: string) {
    return newLine(productId, data);
  }

  const update = (i: number, patch: Partial<DraftLine>) => {
    setLines((prev) =>
      prev.map((l, idx) => {
        if (idx !== i) return l;
        const next = { ...l, ...patch };
        // Changing product resets the rate to list price.
        if (patch.productId) {
          const p = byId(data.products, patch.productId);
          next.rate = p?.pricePerBox ?? next.rate;
        }
        return next;
      }),
    );
  };

  const computed = lines.map((l) => {
    const p = byId(data.products, l.productId);
    return lineCalc(l.length, l.width, l.unit, l.wastagePct, l.auto ? null : l.boxes, p?.boxCoverageSqft ?? 1, p?.piecesPerBox ?? 1, l.rate);
  });
  const t = totals(computed.map((c) => c.amount), discountPct, gstPct);

  const save = (status: Quotation["status"]) => {
    const seq = data.quotations.length + 1;
    const q: Quotation = {
      id: "q" + Date.now(),
      number: `QT-${todayISO().slice(0, 4)}-${String(seq).padStart(4, "0")}`,
      customerId,
      date: todayISO(),
      status,
      lines: lines.map(({ auto, ...l }, i) => ({ ...l, boxes: computed[i].boxes })),
      discountPct,
      gstPct,
      salespersonId: "u3",
      note,
    };
    act((d) => {
      d.quotations.unshift(q);
      d.enquiries
        .filter((e) => e.customerId === customerId && e.status === "New")
        .forEach((e) => (e.status = "Quoted"));
    }, `Created quotation ${q.number} for ${byId(data.customers, customerId)?.name}`);
    router.push("/erp/quotations");
  };

  return (
    <div className="erp-fade">
      <Link href="/erp/quotations" className="erp-faint mb-3 inline-flex items-center gap-1.5 text-sm hover:underline"><ArrowLeft size={14} /> Quotations</Link>
      <PageHeader title="New quotation" subtitle="Area, box and wastage calculations update live. GST and discount applied on save." />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card>
            <Field label="Customer">
              <select className="erp-select" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.city} ({c.type})</option>)}
              </select>
            </Field>
          </Card>

          {lines.map((l, i) => {
            const p = byId(data.products, l.productId);
            const c = computed[i];
            return (
              <Card key={i}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="erp-eyebrow">Line {i + 1}</span>
                  {lines.length > 1 ? (
                    <button onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== i))} className="erp-faint hover:text-[var(--bad)]"><Trash2 size={15} /></button>
                  ) : null}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Product">
                    <select className="erp-select" value={l.productId} onChange={(e) => update(i, { productId: e.target.value })}>
                      {data.products.map((pr) => <option key={pr.id} value={pr.id}>{pr.name} · {pr.size}</option>)}
                    </select>
                  </Field>
                  <Field label="Room / area label">
                    <input className="erp-input" value={l.room} onChange={(e) => update(i, { room: e.target.value })} placeholder="e.g. Living room floor" />
                  </Field>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="erp-faint text-xs">Presets:</span>
                  {AREA_PRESETS.map((pr) => (
                    <button key={pr.label} className="erp-badge erp-neutral hover:bg-[var(--panel-3)]" onClick={() => update(i, { length: pr.length, width: pr.width, unit: pr.unit })}>{pr.label}</button>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <Field label="Length"><input type="number" className="erp-input" value={l.length} onChange={(e) => update(i, { length: +e.target.value })} /></Field>
                  <Field label="Width"><input type="number" className="erp-input" value={l.width} onChange={(e) => update(i, { width: +e.target.value })} /></Field>
                  <Field label="Unit">
                    <select className="erp-select" value={l.unit} onChange={(e) => update(i, { unit: e.target.value as "ft" | "m" })}><option value="ft">ft</option><option value="m">m</option></select>
                  </Field>
                  <Field label="Wastage %"><input type="number" className="erp-input" value={l.wastagePct} onChange={(e) => update(i, { wastagePct: +e.target.value })} /></Field>
                  <Field label="Rate / box"><input type="number" className="erp-input" value={l.rate} onChange={(e) => update(i, { rate: +e.target.value })} /></Field>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-[var(--r-sm)] bg-[var(--panel-2)] p-3 text-sm sm:grid-cols-4">
                  <Derived label="Area" value={`${c.area.toFixed(1)} sqft`} />
                  <div>
                    <p className="erp-faint text-[0.65rem] uppercase">Boxes</p>
                    <div className="flex items-center gap-1">
                      <input type="number" className="erp-input erp-num !w-16 !py-0.5" value={c.boxes}
                        onChange={(e) => update(i, { auto: false, boxes: Math.max(0, +e.target.value) })} />
                      {!l.auto ? <button className="erp-faint text-[0.65rem] underline" onClick={() => update(i, { auto: true })}>auto</button> : null}
                    </div>
                  </div>
                  <Derived label="Pieces" value={String(c.pieces)} />
                  <Derived label="Amount" value={inr(c.amount)} strong />
                </div>
                <p className="erp-faint mt-2 text-xs">{p?.piecesPerBox} pcs/box · covers {p?.boxCoverageSqft} sqft/box · lays {c.laidSqft.toFixed(1)} sqft</p>
              </Card>
            );
          })}

          <Btn onClick={() => setLines((prev) => [...prev, newLineFor(data.products[0]?.id ?? "")])}><Plus size={15} /> Add line</Btn>
        </div>

        {/* Summary */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <SectionTitle><span className="inline-flex items-center gap-2"><Calculator size={15} /> Summary</span></SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Discount %"><input type="number" className="erp-input" value={discountPct} onChange={(e) => setDiscountPct(+e.target.value)} /></Field>
              <Field label="GST %"><input type="number" className="erp-input" value={gstPct} onChange={(e) => setGstPct(+e.target.value)} /></Field>
            </div>
            <div className="mt-4 space-y-1.5 text-sm">
              <Row k="Subtotal" v={inr(t.subtotal)} />
              {discountPct ? <Row k={`Discount (${discountPct}%)`} v={`− ${inr(t.discount)}`} /> : null}
              <Row k="Taxable" v={inr(t.taxable)} />
              <Row k={`GST (${gstPct}%)`} v={inr(t.gst)} />
              <div className="mt-2 flex items-center justify-between border-t border-[var(--line-strong)] pt-3">
                <span className="font-semibold">Grand total</span>
                <Money value={t.grandTotal} className="text-xl font-semibold" />
              </div>
            </div>
            <Field label="Note"><textarea className="erp-textarea mt-3" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note for the customer" /></Field>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Btn onClick={() => save("Draft")}>Save draft</Btn>
              <Btn variant="primary" onClick={() => save("Sent")}>Save &amp; send</Btn>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function newLine(productId: string, data: ReturnType<typeof useErp>["data"]): DraftLine {
  const p = byId(data.products, productId);
  return { productId, room: "", length: 10, width: 10, unit: "ft", wastagePct: 10, boxes: 0, rate: p?.pricePerBox ?? 0, auto: true };
}

function Derived({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <p className="erp-faint text-[0.65rem] uppercase">{label}</p>
      <p className={`erp-num ${strong ? "font-semibold" : ""}`}>{value}</p>
    </div>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex items-center justify-between"><span className="erp-muted">{k}</span><span className="erp-num">{v}</span></div>;
}

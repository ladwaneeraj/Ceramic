/**
 * Print / PDF preview. Opens a clean, self-contained document in a new window
 * and triggers the browser's print dialog (Save as PDF). No dependency, works
 * on a static host. Also used to render WhatsApp attachment previews.
 */
import { site, fullAddressLine, PHONE_DISPLAY } from "@/lib/site";
import type { ERPData, Quotation, Invoice } from "./types";
import { users } from "./seed";
import { byId, invoicePaid, invoiceDue, quoteTotal } from "./metrics";
import { lineCalc, totals } from "./calc";
import { inr, fmtDate } from "./format";

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

function shell(title: string, inner: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: 'Inter', system-ui, sans-serif; color: #241f1a; margin: 0; padding: 40px; font-size: 13px; line-height: 1.5; }
  .doc { max-width: 760px; margin: 0 auto; }
  .lh { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #40372e; padding-bottom: 16px; }
  .brand { font-family: Georgia, serif; font-size: 22px; letter-spacing: 0.02em; }
  .muted { color: #7d6a56; font-size: 11px; }
  .title { font-family: Georgia, serif; font-size: 26px; margin: 24px 0 2px; }
  .meta { display: flex; gap: 48px; margin: 18px 0 24px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: #7d6a56; border-bottom: 1px solid #ded4c6; padding: 8px 6px; }
  td { padding: 9px 6px; border-bottom: 1px solid #efe8dd; vertical-align: top; }
  .r { text-align: right; }
  .totals { margin-left: auto; width: 280px; margin-top: 16px; }
  .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
  .grand { border-top: 2px solid #40372e; margin-top: 6px; padding-top: 10px !important; font-size: 17px; font-weight: 600; }
  .foot { margin-top: 40px; border-top: 1px solid #ded4c6; padding-top: 14px; color: #7d6a56; font-size: 11px; }
  @media print { body { padding: 0; } .noprint { display: none; } }
</style></head><body><div class="doc">
<div class="lh"><div><div class="brand">${esc(site.name)}</div><div class="muted">${esc(fullAddressLine)}</div><div class="muted">${esc(PHONE_DISPLAY)}</div></div>
<div class="muted" style="text-align:right">GSTIN 29ABCDE1234F1Z5<br>${esc(site.category)}</div></div>
${inner}
<div class="foot">This is a computer-generated document. Prices are indicative and valid for 15 days. E & O.E.</div>
</div>
<script>window.onload=function(){setTimeout(function(){window.print();},250);};</script>
</body></html>`;
}

export function openDocument(title: string, inner: string) {
  const w = window.open("", "_blank", "width=820,height=1000");
  if (!w) {
    alert("Please allow pop-ups to preview the document.");
    return;
  }
  w.document.open();
  w.document.write(shell(title, inner));
  w.document.close();
}

export function quotationInner(d: ERPData, q: Quotation): string {
  const cust = byId(d.customers, q.customerId);
  const sales = byId(users, q.salespersonId);
  const rows = q.lines.map((l) => {
    const p = byId(d.products, l.productId)!;
    const c = lineCalc(l.length, l.width, l.unit, l.wastagePct, l.boxes, p.boxCoverageSqft, p.piecesPerBox, l.rate);
    return `<tr><td><b>${esc(p.name)}</b><br><span class="muted">${esc(p.size)} · ${esc(l.room)} · ${l.length}×${l.width} ${l.unit} · ${c.area.toFixed(0)} sqft · ${l.wastagePct}% wastage</span></td>
    <td class="r">${c.boxes}</td><td class="r">${c.pieces}</td><td class="r">${inr(l.rate)}</td><td class="r">${inr(c.amount)}</td></tr>`;
  }).join("");
  const t = totals(q.lines.map((l) => l.boxes * l.rate), q.discountPct, q.gstPct);
  return `
  <div class="title">Quotation</div><div class="muted">${esc(q.number)}</div>
  <div class="meta">
    <div><div class="muted">Billed to</div><b>${esc(cust?.name ?? "")}</b><br><span class="muted">${esc(cust?.city ?? "")} · ${esc(cust?.phone ?? "")}</span></div>
    <div><div class="muted">Date</div>${esc(fmtDate(q.date))}<br><div class="muted" style="margin-top:6px">Prepared by</div>${esc(sales?.name ?? "Sales desk")}</div>
  </div>
  <table><thead><tr><th>Item</th><th class="r">Boxes</th><th class="r">Pieces</th><th class="r">Rate/box</th><th class="r">Amount</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="totals">
    <div><span class="muted">Subtotal</span><span>${inr(t.subtotal)}</span></div>
    ${q.discountPct ? `<div><span class="muted">Discount (${q.discountPct}%)</span><span>− ${inr(t.discount)}</span></div>` : ""}
    <div><span class="muted">Taxable</span><span>${inr(t.taxable)}</span></div>
    <div><span class="muted">GST (${q.gstPct}%)</span><span>${inr(t.gst)}</span></div>
    <div class="grand"><span>Total</span><span>${inr(t.grandTotal)}</span></div>
  </div>`;
}

export function invoiceInner(d: ERPData, inv: Invoice): string {
  const cust = byId(d.customers, inv.customerId);
  const q = inv.quotationId ? byId(d.quotations, inv.quotationId) : undefined;
  const rows = (q?.lines ?? []).map((l) => {
    const p = byId(d.products, l.productId)!;
    return `<tr><td><b>${esc(p.name)}</b><br><span class="muted">${esc(p.size)} · ${l.boxes} boxes</span></td><td class="r">${inr(l.boxes * l.rate)}</td></tr>`;
  }).join("");
  const paid = invoicePaid(inv);
  return `
  <div class="title">Tax Invoice</div><div class="muted">${esc(inv.number)}</div>
  <div class="meta">
    <div><div class="muted">Billed to</div><b>${esc(cust?.name ?? "")}</b><br><span class="muted">${esc(cust?.city ?? "")} · ${esc(cust?.phone ?? "")}</span></div>
    <div><div class="muted">Date</div>${esc(fmtDate(inv.date))}<br><div class="muted" style="margin-top:6px">Due</div>${esc(fmtDate(inv.dueDate))}</div>
  </div>
  ${rows ? `<table><thead><tr><th>Item</th><th class="r">Amount</th></tr></thead><tbody>${rows}</tbody></table>` : ""}
  <div class="totals">
    <div><span class="muted">Invoice total</span><span>${inr(inv.amount)}</span></div>
    <div><span class="muted">Paid</span><span>${inr(paid)}</span></div>
    <div class="grand"><span>Balance due</span><span>${inr(invoiceDue(inv))}</span></div>
  </div>`;
}

export function quotationTotalHint(d: ERPData, q: Quotation): number {
  return quoteTotal(d, q.id);
}

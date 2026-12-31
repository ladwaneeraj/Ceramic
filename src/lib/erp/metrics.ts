/** Pure selectors over ERPData — lookups and the numbers the dashboard shows. */
import { photos, type Photo } from "@/lib/images";
import type { ERPData, Product, Batch, Invoice } from "./types";

export const byId = <T extends { id: string }>(arr: T[], id: string | undefined): T | undefined =>
  arr.find((x) => x.id === id);

export const productPhoto = (p: Product): Photo => photos[p.photoKey];

export const brandName = (d: ERPData, id: string): string => byId(d.brands, id)?.name ?? "—";
export const customerName = (d: ERPData, id: string): string => byId(d.customers, id)?.name ?? "—";
export const productName = (d: ERPData, id: string): string => byId(d.products, id)?.name ?? "—";

export type Stock = { onHand: number; reserved: number; damaged: number; available: number };

export function productStock(d: ERPData, productId: string): Stock {
  const bs = d.batches.filter((b) => b.productId === productId);
  const onHand = bs.reduce((s, b) => s + b.qtyBoxes, 0);
  const reserved = bs.reduce((s, b) => s + b.reservedBoxes, 0);
  const damaged = bs.reduce((s, b) => s + b.damagedBoxes, 0);
  return { onHand, reserved, damaged, available: onHand - reserved - damaged };
}

export const batchStock = (b: Batch): number => b.qtyBoxes - b.reservedBoxes - b.damagedBoxes;

/** Stock valuation at cost across all batches (₹). */
export function stockValuation(d: ERPData): number {
  return d.batches.reduce((s, b) => s + b.qtyBoxes * b.costPerBox, 0);
}

export const invoicePaid = (inv: Invoice): number => inv.payments.reduce((s, p) => s + p.amount, 0);
export const invoiceDue = (inv: Invoice): number => Math.max(0, inv.amount - invoicePaid(inv));

export function outstanding(d: ERPData): number {
  return d.invoices.reduce((s, inv) => s + invoiceDue(inv), 0);
}

export function revenueCollected(d: ERPData): number {
  return d.invoices.reduce((s, inv) => s + invoicePaid(inv), 0);
}

export function invoicedTotal(d: ERPData): number {
  return d.invoices.reduce((s, inv) => s + inv.amount, 0);
}

export const LOW_STOCK = 15;

export function lowStock(d: ERPData): { product: Product; available: number }[] {
  return d.products
    .map((product) => ({ product, available: productStock(d, product.id).available }))
    .filter((x) => x.available <= LOW_STOCK)
    .sort((a, b) => a.available - b.available);
}

export function damagedBoxes(d: ERPData): number {
  return d.batches.reduce((s, b) => s + b.damagedBoxes, 0);
}

/** Collected revenue grouped by the last `months` calendar months. */
export function revenueByMonth(d: ERPData, months = 6): { label: string; value: number }[] {
  const now = new Date();
  const buckets: { key: string; label: string; value: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${dt.getFullYear()}-${dt.getMonth()}`,
      label: dt.toLocaleDateString("en-IN", { month: "short" }),
      value: 0,
    });
  }
  for (const inv of d.invoices) {
    for (const pay of inv.payments) {
      const dt = new Date(pay.date);
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const b = buckets.find((x) => x.key === key);
      if (b) b.value += pay.amount;
    }
  }
  return buckets.map(({ label, value }) => ({ label, value }));
}

/** Invoiced amount split by product category (approx revenue mix). */
export function salesByCategory(d: ERPData): { label: string; value: number }[] {
  const map = new Map<string, number>();
  for (const q of d.quotations) {
    if (q.status !== "Converted" && q.status !== "Approved") continue;
    for (const l of q.lines) {
      const p = byId(d.products, l.productId);
      if (!p) continue;
      map.set(p.category, (map.get(p.category) ?? 0) + l.boxes * l.rate);
    }
  }
  return [...map.entries()].map(([label, value]) => ({ label, value: Math.round(value) })).sort((a, b) => b.value - a.value);
}

export function topProducts(d: ERPData, n = 5): { product: Product; boxes: number }[] {
  const map = new Map<string, number>();
  for (const q of d.quotations) {
    for (const l of q.lines) map.set(l.productId, (map.get(l.productId) ?? 0) + l.boxes);
  }
  return [...map.entries()]
    .map(([id, boxes]) => ({ product: byId(d.products, id)!, boxes }))
    .filter((x) => x.product)
    .sort((a, b) => b.boxes - a.boxes)
    .slice(0, n);
}

/** Quotation grand total (mirrors calc.totals, kept here for list views). */
export function quoteTotal(d: ERPData, qId: string): number {
  const q = byId(d.quotations, qId);
  if (!q) return 0;
  const sub = q.lines.reduce((s, l) => s + l.boxes * l.rate, 0);
  const taxable = sub - (sub * q.discountPct) / 100;
  return Math.round(taxable * (1 + q.gstPct / 100));
}

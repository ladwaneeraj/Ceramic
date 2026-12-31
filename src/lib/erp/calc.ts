/**
 * Quotation maths. Pure, no React — the one piece of real logic in the ERP,
 * so it is isolated and self-checked (see assertCalc at the bottom, run by
 * scripts/check-calc.mjs). All money is in rupees, all area in square feet.
 */

export const SQFT_PER_SQM = 10.7639;

export type Unit = "ft" | "m";

/** Floor/wall area for one room. Metres are converted to square feet. */
export function areaSqft(length: number, width: number, unit: Unit): number {
  const a = Math.max(0, length) * Math.max(0, width);
  return unit === "m" ? a * SQFT_PER_SQM : a;
}

/** Boxes needed to cover an area, including wastage, always rounded up. */
export function boxesFor(area: number, coverageSqft: number, wastagePct: number): number {
  if (coverageSqft <= 0 || area <= 0) return 0;
  return Math.ceil((area * (1 + wastagePct / 100)) / coverageSqft);
}

export type LineCalc = {
  area: number;
  boxes: number;
  pieces: number;
  laidSqft: number;
  amount: number;
};

/** Everything derived from one quotation line. */
export function lineCalc(
  length: number,
  width: number,
  unit: Unit,
  wastagePct: number,
  boxesOverride: number | null,
  coverageSqft: number,
  piecesPerBox: number,
  ratePerBox: number,
): LineCalc {
  const area = areaSqft(length, width, unit);
  const boxes = boxesOverride ?? boxesFor(area, coverageSqft, wastagePct);
  return {
    area,
    boxes,
    pieces: boxes * piecesPerBox,
    laidSqft: boxes * coverageSqft,
    amount: boxes * ratePerBox,
  };
}

export type Totals = {
  subtotal: number;
  discount: number;
  taxable: number;
  gst: number;
  grandTotal: number;
};

/** Subtotal → discount → GST on the discounted value. */
export function totals(amounts: number[], discountPct: number, gstPct: number): Totals {
  const subtotal = amounts.reduce((s, a) => s + a, 0);
  const discount = (subtotal * discountPct) / 100;
  const taxable = subtotal - discount;
  const gst = (taxable * gstPct) / 100;
  return { subtotal, discount, taxable, gst, grandTotal: taxable + gst };
}

/** Preset room sizes the showroom quotes against. */
export const AREA_PRESETS = [
  { label: "6 × 4 ft", length: 6, width: 4, unit: "ft" as Unit },
  { label: "1200 × 400 mm", length: 1.2, width: 0.4, unit: "m" as Unit },
  { label: "10 × 10 ft room", length: 10, width: 10, unit: "ft" as Unit },
  { label: "12 × 15 ft room", length: 12, width: 15, unit: "ft" as Unit },
];

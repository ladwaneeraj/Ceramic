/**
 * Self-check for the quotation maths in src/lib/erp/calc.ts.
 * Run: node scripts/check-calc.mjs  (logic mirrored here — no TS build needed).
 */
const SQFT_PER_SQM = 10.7639;
const areaSqft = (l, w, u) => (u === "m" ? l * w * SQFT_PER_SQM : l * w);
const boxesFor = (a, cov, waste) =>
  cov <= 0 || a <= 0 ? 0 : Math.ceil((a * (1 + waste / 100)) / cov);
const totals = (amts, disc, gst) => {
  const subtotal = amts.reduce((s, a) => s + a, 0);
  const discount = (subtotal * disc) / 100;
  const taxable = subtotal - discount;
  const tax = (taxable * gst) / 100;
  return { subtotal, discount, taxable, gst: tax, grandTotal: taxable + tax };
};

let fails = 0;
const eq = (name, got, want) => {
  const ok = Math.abs(got - want) < 1e-6;
  if (!ok) { fails++; console.error(`FAIL ${name}: got ${got}, want ${want}`); }
  else console.log(`ok   ${name} = ${got}`);
};

eq("area 6x4 ft", areaSqft(6, 4, "ft"), 24);
eq("area 1200x400mm->sqft", areaSqft(1.2, 0.4, "m"), 0.48 * SQFT_PER_SQM);
eq("boxes 24sqft @15.5cov +10%", boxesFor(24, 15.5, 10), 2);
eq("boxes 150sqft @12.9cov +8%", boxesFor(150, 12.9, 8), 13);
eq("boxes zero area", boxesFor(0, 15.5, 10), 0);

const t = totals([1000, 2000], 10, 18);
eq("subtotal", t.subtotal, 3000);
eq("discount 10%", t.discount, 300);
eq("taxable", t.taxable, 2700);
eq("gst 18%", t.gst, 486);
eq("grand total", t.grandTotal, 3186);

if (fails) { console.error(`\n${fails} check(s) failed`); process.exit(1); }
console.log("\nAll calc checks passed.");

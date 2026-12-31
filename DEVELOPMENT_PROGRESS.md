# Ceramic Studio ERP — Development Progress

A premium, frontend-only Tile Showroom ERP built **alongside** the existing
Ceramic Studio marketing website, inside the same Next.js app, under `/erp`.
The public site is untouched and fully preserved.

**Stack reused (no new dependencies):** Next.js 16 (static export), React 19,
Tailwind v4, lucide-react. Charts are hand-built SVG. State is React context +
localStorage. Quotation maths live in a pure, self-checked module.

---

## Status

| Phase | Module | State |
|------|--------|-------|
| 1 | Foundation (routing gate, design system, store, seed, role switcher, shell) | ✅ Done |
| 2 | Admin dashboard (KPIs, revenue trend, category mix, low stock, deliveries, activity) | ✅ Done |
| 3 | Product & inventory (catalogue, batches, godowns, damage, stock moves, transfers) | ✅ Done |
| 4 | Sales & quotations (live calculator, builder, PDF/print, invoices, payments, convert) | ✅ Done |
| 5 | Customers + CRM (pipeline, follow-ups, approvals, performance, recommendations) | ✅ Done |
| 6 | Project gallery (tile ↔ project search) | ✅ Done |
| 7 | Delivery management + mobile staff workflow (OTP, signature, photo, confirm) | ✅ Done |
| 8 | WhatsApp experience simulation (7 templates, phone preview, PDF attach) | ✅ Done |
| 9 | AI Studio (NL search, image search, assistant, visualizer, stock insights) | ✅ Done |
| 10 | Customer portal (simulated login, approve, track orders/deliveries, invoices) | ✅ Done |
| 11 | Purchases/suppliers + settings + polish + production build | ✅ Done |

Production build: **passing** (`next build`, static export, 31 pages, 13 ERP routes prerendered).
Calculator self-check: **passing** (`node scripts/check-calc.mjs`).
Smoke-tested in-browser: dashboard, inventory drawer, quotation builder (live maths correct),
public site intact — no console errors. `/erp/` excluded from robots.

### Known limitations / deferred
- Signature image is captured on a canvas but only the "signed by" name + date are
  persisted (keeps localStorage small); the drawn image is not stored.
- No entry link from the public site into `/erp` (brief asked to keep nav separate) —
  reach the ERP at `/erp`.
- Quotations/enquiries are created, not edited after the fact (demo scope).

---

## Architecture (where things live)

```
src/
  app/
    layout.tsx              root; now renders <SiteShell> (chrome gate)
    erp/
      layout.tsx            ErpProvider + ErpShell (client)
      erp.css               ERP design system, scoped to .erp-root
      page.tsx              dashboard
      <module>/page.tsx     one folder per module (no dynamic routes)
  components/
    site-shell.tsx          hides public chrome on /erp
    erp/
      shell.tsx             sidebar, topbar, role switcher, notifications
      ui.tsx                Card, DataTable, Drawer, Modal, StatCard, Badge, fields
      charts.tsx            SVG BarChart, AreaChart, Donut, Sparkline
  lib/erp/
    types.ts                domain model
    seed.ts                 deterministic demo data (50+ products, 16 customers, …)
    store.tsx               context + localStorage + act() mutator + role
    calc.ts                 quotation maths (pure, self-checked)
    metrics.ts              selectors (stock, revenue, outstanding, mixes)
    format.ts               ₹ / Indian number / date formatting
    nav.ts                  nav items + per-role access
scripts/check-calc.mjs      calculator self-check
```

### Key decisions
- **Chrome gate, not a route-group move**: `SiteShell` returns `/erp` children
  without the public header/footer/cursor/smooth-scroll. No existing files moved.
- **No dynamic routes** (static export friction): detail views are Drawers/Modals
  over client state.
- **Single `act(draft => …, auditMsg)` mutator**: every write clones the dataset,
  mutates, persists to localStorage and appends an audit entry. Shared state across
  roles is automatic — one dataset, many views.
- **Roles** switch live in the topbar (no real auth). `nav.ts` controls access;
  the shell redirects to a legal route when a role can't see the current page.

## Resume instructions
Next: build Phase 3 (inventory) as `src/app/erp/inventory/page.tsx` reusing
`DataTable`, `Drawer`, and `metrics.productStock`. Then phases 4–11 as listed.
Run `npx next build` after each module. Keep this file updated.

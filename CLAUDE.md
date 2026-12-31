# Ceramic Studio — project guide

Two things live in this one Next.js app:

1. **The public website** (`src/app/{page,about,collections,inspiration,visit,contact}`) —
   an editorial tiles-showroom marketing site. **Do not change its behaviour,
   content, routes, SEO or styling** unless explicitly asked.
2. **The ERP** (`src/app/erp/**`) — a premium, frontend-only showroom management
   app. All new ERP work goes here.

## Hard rules
- **Static export** (`next.config.ts: output: "export"`). No server, no API routes,
  no server actions. ERP state is **localStorage + React context** only.
- **No new runtime dependencies.** Reuse Tailwind v4, lucide-react, and the
  existing Pexels image pipeline. Charts are hand-built SVG (`components/erp/charts.tsx`).
- **No dynamic route segments in the ERP** — they fight static export. Use the
  `Drawer`/`Modal` primitives over client state for detail views.
- `trailingSlash: true` and a configurable `basePath` (`/Ceramic` in CI) — always
  link with `next/link` and load images through `next/image` so both are handled.
- The ERP must never claim a simulation is a live integration (WhatsApp, OTP,
  payments, AI are all simulated with dummy data).

## ERP conventions
- Reuse primitives in `components/erp/ui.tsx` (Card, PageHeader, DataTable, Drawer,
  Modal, StatCard, Badge/StatusBadge, Btn, Field, Segmented, SearchInput).
- All writes go through `useErp().act(draft => …, "audit message")`. Reads via
  `useErp().data` and the pure selectors in `lib/erp/metrics.ts`.
- Money/date formatting: `lib/erp/format.ts` (`inr`, `inrShort`, `fmtDate`).
- Quotation maths: `lib/erp/calc.ts` only — keep it pure and update
  `scripts/check-calc.mjs` when its logic changes (`node scripts/check-calc.mjs`).
- Guard every page on `useErp().hydrated` before reading persisted data.

## Verify before done
`npx tsc --noEmit` → `npx next build` → `node scripts/check-calc.mjs`.
See `DEVELOPMENT_PROGRESS.md` for phase status and resume steps.

> Note: the knowledge-graph MCP guidance in `~/CLAUDE.md` still applies for code exploration.

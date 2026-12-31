"use client";

import Link from "next/link";
import { IndianRupee, Wallet, Boxes, FileClock, TriangleAlert, Truck, ArrowUpRight } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import { PageHeader, StatCard, Card, SectionTitle, StatusBadge, Money, Badge } from "@/components/erp/ui";
import { AreaChart, Donut, CHART_COLORS } from "@/components/erp/charts";
import {
  revenueCollected, outstanding, stockValuation, revenueByMonth, salesByCategory,
  lowStock, damagedBoxes, topProducts, productStock,
} from "@/lib/erp/metrics";
import { inr, inrShort, fmtDateShort } from "@/lib/erp/format";

export default function Dashboard() {
  const { data, hydrated, user } = useErp();
  if (!hydrated) return <DashSkeleton />;

  const pendingQuotes = data.quotations.filter((q) => q.status === "Draft" || q.status === "Sent").length;
  const scheduled = data.deliveries.filter((d) => d.status === "Scheduled" || d.status === "Dispatched");
  const low = lowStock(data);
  const revMonths = revenueByMonth(data, 6);
  const cats = salesByCategory(data).map((c, i) => ({ ...c, color: CHART_COLORS[i % CHART_COLORS.length] }));

  const first = user.name.split(" ")[0];

  return (
    <div className="erp-fade">
      <PageHeader
        title={`Good day, ${first}`}
        subtitle="Live view of sales, stock, payments and deliveries across the showroom."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Revenue collected" value={inrShort(revenueCollected(data))} sub="all paid invoices" trend={{ dir: "up", value: "12.4%" }} icon={<IndianRupee size={16} />} accent />
        <StatCard label="Outstanding" value={inrShort(outstanding(data))} sub="to be collected" icon={<Wallet size={16} />} />
        <StatCard label="Stock valuation" value={inrShort(stockValuation(data))} sub="at cost" icon={<Boxes size={16} />} />
        <StatCard label="Pending quotations" value={String(pendingQuotes)} sub="draft or sent" icon={<FileClock size={16} />} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle right={<span className="erp-faint text-xs">Last 6 months</span>}>Revenue collected</SectionTitle>
          <AreaChart data={revMonths} height={230} format={inr} />
        </Card>
        <Card>
          <SectionTitle>Sales by category</SectionTitle>
          {cats.length ? (
            <Donut data={cats} centerValue={inrShort(cats.reduce((s, c) => s + c.value, 0))} centerLabel="booked" />
          ) : (
            <p className="erp-faint text-sm">No converted orders yet.</p>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Low stock */}
        <Card>
          <SectionTitle right={<Link href="/erp/inventory" className="erp-faint text-xs hover:underline">View all</Link>}>
            <span className="inline-flex items-center gap-2"><TriangleAlert size={15} style={{ color: "var(--warn)" }} /> Low stock</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {low.slice(0, 6).map(({ product, available }) => (
              <li key={product.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">{product.name}</span>
                <Badge tone={available <= 5 ? "bad" : "warn"}>{available} boxes</Badge>
              </li>
            ))}
            {low.length === 0 ? <li className="erp-faint text-sm">Everything well stocked.</li> : null}
          </ul>
        </Card>

        {/* Deliveries */}
        <Card>
          <SectionTitle right={<Link href="/erp/deliveries" className="erp-faint text-xs hover:underline">View all</Link>}>
            <span className="inline-flex items-center gap-2"><Truck size={15} /> Upcoming deliveries</span>
          </SectionTitle>
          <ul className="space-y-3">
            {scheduled.slice(0, 5).map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate">{d.address}</span>
                  <span className="erp-faint text-xs">{fmtDateShort(d.date)} · {d.slot}</span>
                </span>
                <StatusBadge status={d.status} />
              </li>
            ))}
            {scheduled.length === 0 ? <li className="erp-faint text-sm">No pending deliveries.</li> : null}
          </ul>
        </Card>

        {/* Top products */}
        <Card>
          <SectionTitle>Top moving products</SectionTitle>
          <ul className="space-y-2.5">
            {topProducts(data, 6).map(({ product, boxes }) => (
              <li key={product.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">{product.name}</span>
                <span className="erp-num erp-faint">{boxes} boxes</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>Recent activity</SectionTitle>
          <ul className="space-y-0">
            {data.audit.slice(0, 7).map((a) => (
              <li key={a.id} className="flex items-start gap-3 border-b border-[var(--line)] py-2.5 text-sm last:border-0">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--accent)" }} />
                <span className="flex-1">{a.action}</span>
                <span className="erp-faint shrink-0 text-xs">{fmtDateShort(a.date)}</span>
                <span className="erp-faint hidden shrink-0 text-xs sm:inline">· {a.actor}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <SectionTitle>Watch-list</SectionTitle>
          <div className="space-y-3 text-sm">
            <Stat row="Damaged stock" value={`${damagedBoxes(data)} boxes`} tone="bad" />
            <Stat row="Reserved stock" value={`${data.batches.reduce((s, b) => s + b.reservedBoxes, 0)} boxes`} tone="info" />
            <Stat row="Open enquiries" value={String(data.enquiries.filter((e) => e.status === "New" || e.status === "Follow-up").length)} tone="warn" />
            <Stat row="Invoices unpaid" value={String(data.invoices.filter((i) => i.status !== "Paid").length)} tone="warn" />
            <Stat row="Products in catalogue" value={String(data.products.length)} tone="neutral" />
          </div>
          <Link href="/erp/ai" className="erp-btn erp-btn-soft erp-btn-sm mt-4 w-full">
            Smart insights <ArrowUpRight size={14} />
          </Link>
        </Card>
      </div>
    </div>
  );
}

function Stat({ row, value, tone }: { row: string; value: string; tone: "ok" | "warn" | "bad" | "info" | "neutral" }) {
  return (
    <div className="flex items-center justify-between">
      <span className="erp-muted">{row}</span>
      <Badge tone={tone}>{value}</Badge>
    </div>
  );
}

function DashSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="mb-6 h-8 w-56 rounded bg-[var(--panel-3)]" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-[var(--r)] bg-[var(--panel-3)]" />
        ))}
      </div>
      <div className="mt-4 h-72 rounded-[var(--r)] bg-[var(--panel-3)]" />
    </div>
  );
}

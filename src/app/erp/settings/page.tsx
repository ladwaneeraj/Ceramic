"use client";

import Link from "next/link";
import { RotateCcw, ShieldCheck, Database, ExternalLink } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import { PageHeader, Card, Btn, Badge, SectionTitle, Avatar, KeyVal } from "@/components/erp/ui";

export default function SettingsPage() {
  const { data, hydrated, user, role, reset } = useErp();
  if (!hydrated) return null;

  const counts: [string, number][] = [
    ["Products", data.products.length],
    ["Batches", data.batches.length],
    ["Customers", data.customers.length],
    ["Suppliers", data.suppliers.length],
    ["Quotations", data.quotations.length],
    ["Invoices", data.invoices.length],
    ["Deliveries", data.deliveries.length],
    ["Projects", data.projects.length],
  ];

  const doReset = () => {
    if (window.confirm("Reset all demo data to its original state? Any changes you made will be lost.")) reset();
  };

  return (
    <div className="erp-fade">
      <PageHeader title="Settings" subtitle="Session, demo data and about this build." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle>Current session</SectionTitle>
          <div className="flex items-center gap-3">
            <Avatar initials={user.initials} size={44} />
            <div><p className="font-medium">{user.name}</p><p className="erp-faint text-sm">{user.title}</p></div>
            <Badge tone="info">{role}</Badge>
          </div>
          <p className="erp-faint mt-3 text-xs">Switch roles any time from the avatar menu in the top-right. All four roles share the same live data.</p>
        </Card>

        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><Database size={15} /> Demo data</span></SectionTitle>
          <div className="grid grid-cols-2 gap-x-6">
            {counts.map(([k, v]) => <KeyVal key={k} k={k} v={v} />)}
          </div>
          <p className="erp-faint mt-3 text-xs">Changes persist in your browser (localStorage). Resetting restores the original showroom dataset.</p>
          <Btn className="mt-3" onClick={doReset}><RotateCcw size={14} /> Reset demo data</Btn>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle><span className="inline-flex items-center gap-2"><ShieldCheck size={15} /> About this build</span></SectionTitle>
          <p className="text-sm leading-relaxed erp-muted">
            This is a front-end demonstration ERP for Ceramic Studio, Davanagere. It runs entirely in the browser with no
            backend. The following are realistic simulations for demonstration only and are <b>not</b> live integrations:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["WhatsApp messaging", "Customer OTP", "Payment processing", "GPS / delivery tracking", "AI search & assistant"].map((s) => (
              <Badge key={s} tone="neutral" dot={false}>{s}</Badge>
            ))}
          </div>
          <Link href="/" className="erp-btn erp-btn-soft erp-btn-sm mt-4"><ExternalLink size={14} /> Back to public website</Link>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { UserPlus, Heart, Phone, MapPin } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Customer } from "@/lib/erp/types";
import {
  PageHeader, Card, DataTable, Drawer, Modal, SearchInput, Btn, Field, Badge,
  Money, StatusBadge, KeyVal, SectionTitle, type Column,
} from "@/components/erp/ui";
import { ProductThumb } from "@/components/erp/product-thumb";
import { byId, quoteTotal, invoicePaid, invoiceDue } from "@/lib/erp/metrics";
import { fmtDate, todayISO, inr } from "@/lib/erp/format";

function stats(data: ReturnType<typeof useErp>["data"], id: string) {
  const quotes = data.quotations.filter((q) => q.customerId === id);
  const invoices = data.invoices.filter((i) => i.customerId === id);
  const quoted = quotes.reduce((s, q) => s + quoteTotal(data, q.id), 0);
  const paid = invoices.reduce((s, i) => s + invoicePaid(i), 0);
  const due = invoices.reduce((s, i) => s + invoiceDue(i), 0);
  return { quotes, invoices, quoted, paid, due };
}

export default function CustomersPage() {
  const { data, hydrated, act } = useErp();
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [sel, setSel] = useState<Customer | null>(null);
  const [add, setAdd] = useState(false);

  const types = ["All", "Retail", "Dealer", "Architect", "Builder"];
  const rows = useMemo(() => {
    const t = q.toLowerCase();
    return data.customers.filter((c) => {
      if (type !== "All" && c.type !== type) return false;
      return !t || c.name.toLowerCase().includes(t) || c.phone.includes(t) || c.city.toLowerCase().includes(t);
    });
  }, [data, q, type]);
  if (!hydrated) return null;

  const cols: Column<Customer>[] = [
    { key: "name", label: "Customer", render: (c) => <span className="font-medium">{c.name}</span> },
    { key: "type", label: "Type", render: (c) => <Badge tone="neutral">{c.type}</Badge> },
    { key: "city", label: "City", render: (c) => <span className="erp-muted">{c.city}</span> },
    { key: "phone", label: "Phone", render: (c) => <span className="erp-faint">{c.phone}</span> },
    { key: "orders", label: "Business", align: "right", render: (c) => <Money value={stats(data, c.id).quoted} /> },
  ];

  return (
    <div className="erp-fade">
      <PageHeader title="Customers" subtitle={`${data.customers.length} customers across retail, dealers, architects and builders.`}
        actions={<Btn variant="primary" onClick={() => setAdd(true)}><UserPlus size={15} /> Add customer</Btn>} />
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <div className="w-full sm:w-64"><SearchInput value={q} onChange={setQ} placeholder="Search name, phone, city…" /></div>
          <select className="erp-select w-auto" value={type} onChange={(e) => setType(e.target.value)}>{types.map((t) => <option key={t}>{t}</option>)}</select>
          <span className="erp-faint ml-auto text-xs">{rows.length} customers</span>
        </div>
        <DataTable columns={cols} rows={rows} getKey={(c) => c.id} onRowClick={setSel} />
      </Card>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ""} wide>
        {sel ? <CustomerDetail c={sel} /> : null}
      </Drawer>
      <AddCustomer open={add} onClose={() => setAdd(false)} onAdd={(c) => act((d) => d.customers.unshift(c), `Added customer ${c.name}`)} />
    </div>
  );

  function CustomerDetail({ c }: { c: Customer }) {
    const s = stats(data, c.id);
    const favs = c.favorites.map((id) => byId(data.products, id)).filter(Boolean);
    const enqs = data.enquiries.filter((e) => e.customerId === c.id);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap gap-4">
          <div className="rounded-[var(--r)] bg-[var(--panel-2)] px-4 py-3">
            <Badge tone="neutral">{c.type}</Badge>
            <p className="mt-2 flex items-center gap-1.5 text-sm"><Phone size={13} /> {c.phone}</p>
            <p className="erp-muted flex items-center gap-1.5 text-sm"><MapPin size={13} /> {c.city}</p>
            {c.gstin ? <p className="erp-faint mt-1 text-xs">GSTIN {c.gstin}</p> : null}
            <p className="erp-faint mt-1 text-xs">Customer since {fmtDate(c.createdOn)}</p>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2">
            {[["Quoted", inr(s.quoted)], ["Collected", inr(s.paid)], ["Due", inr(s.due)]].map(([l, v]) => (
              <div key={l} className="erp-card erp-pad text-center"><div className="erp-num text-base font-semibold">{v}</div><div className="erp-faint mt-1 text-[0.6rem] uppercase">{l}</div></div>
            ))}
          </div>
        </div>

        {favs.length ? (
          <div>
            <SectionTitle><span className="inline-flex items-center gap-2"><Heart size={14} /> Saved products</span></SectionTitle>
            <div className="grid grid-cols-4 gap-2">
              {favs.map((p) => p ? (
                <div key={p.id}><ProductThumb product={p} ratio="1/1" sizes="120px" /><p className="mt-1 truncate text-xs">{p.name}</p></div>
              ) : null)}
            </div>
          </div>
        ) : null}

        <div>
          <SectionTitle>Purchase history</SectionTitle>
          {s.quotes.length ? (
            <div className="space-y-2">
              {s.quotes.map((q) => (
                <div key={q.id} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2 text-sm">
                  <span>{q.number} · <span className="erp-faint">{fmtDate(q.date)}</span></span>
                  <span className="flex items-center gap-2"><Money value={quoteTotal(data, q.id)} /><StatusBadge status={q.status} /></span>
                </div>
              ))}
            </div>
          ) : <p className="erp-faint text-sm">No quotations yet.</p>}
        </div>

        {enqs.length ? (
          <div>
            <SectionTitle>Enquiries</SectionTitle>
            <div className="space-y-2">
              {enqs.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2 text-sm">
                  <span>{e.interest} · <span className="erp-faint">{e.source}</span></span><StatusBadge status={e.status} />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }
}

function AddCustomer({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (c: Customer) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [city, setCity] = useState("Davanagere");
  const [type, setType] = useState<Customer["type"]>("Retail");
  const submit = () => {
    onAdd({ id: "c" + Date.now(), name: name.trim(), phone, city, type, createdOn: todayISO(), favorites: [], gstin: type === "Dealer" || type === "Builder" ? "29AAAPC0000R1Z0" : undefined });
    setName(""); setPhone("+91 "); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Add customer"
      footer={<div className="flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" disabled={!name.trim()} onClick={submit}>Add customer</Btn></div>}>
      <div className="space-y-3">
        <Field label="Name"><input className="erp-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer name" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone"><input className="erp-input" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Field label="City"><input className="erp-input" value={city} onChange={(e) => setCity(e.target.value)} /></Field>
        </div>
        <Field label="Type"><select className="erp-select" value={type} onChange={(e) => setType(e.target.value as Customer["type"])}>{["Retail", "Dealer", "Architect", "Builder"].map((t) => <option key={t}>{t}</option>)}</select></Field>
      </div>
    </Modal>
  );
}

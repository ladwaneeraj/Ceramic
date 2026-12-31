"use client";

import { useState } from "react";
import { Plus, Building2, IndianRupee } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Supplier, Purchase } from "@/lib/erp/types";
import {
  PageHeader, Card, DataTable, Drawer, Modal, Segmented, Btn, Field, Money, StatusBadge, KeyVal, SectionTitle, type Column,
} from "@/components/erp/ui";
import { byId } from "@/lib/erp/metrics";
import { inr, fmtDate, todayISO } from "@/lib/erp/format";

export default function PurchasesPage() {
  const { data, hydrated, act } = useErp();
  const [tab, setTab] = useState<"orders" | "suppliers">("orders");
  const [add, setAdd] = useState(false);
  const [sel, setSel] = useState<Supplier | null>(null);
  if (!hydrated) return null;

  const supplierName = (id: string) => byId(data.suppliers, id)?.name ?? "—";
  const totalOutstanding = data.suppliers.reduce((s, x) => s + x.outstanding, 0);

  const pCols: Column<Purchase>[] = [
    { key: "sup", label: "Supplier", render: (p) => <span className="font-medium">{supplierName(p.supplierId)}</span> },
    { key: "date", label: "Date", render: (p) => <span className="erp-faint">{fmtDate(p.date)}</span> },
    { key: "boxes", label: "Boxes", align: "right", render: (p) => <span className="erp-num">{p.boxes}</span> },
    { key: "amt", label: "Amount", align: "right", render: (p) => <Money value={p.amount} /> },
    { key: "status", label: "Status", render: (p) => <StatusBadge status={p.status} /> },
  ];
  const sCols: Column<Supplier>[] = [
    { key: "name", label: "Supplier", render: (s) => <span className="font-medium">{s.name}</span> },
    { key: "city", label: "City", render: (s) => <span className="erp-muted">{s.city}</span> },
    { key: "gstin", label: "GSTIN", render: (s) => <span className="erp-faint">{s.gstin}</span> },
    { key: "out", label: "Outstanding", align: "right", render: (s) => <span style={{ color: s.outstanding ? "var(--bad)" : "var(--ok)" }} className="erp-num font-medium">{inr(s.outstanding)}</span> },
  ];

  return (
    <div className="erp-fade">
      <PageHeader title="Purchases & Suppliers" subtitle={`${data.suppliers.length} suppliers · ${inr(totalOutstanding)} payable`}
        actions={<>
          <Segmented value={tab} onChange={setTab} options={[{ value: "orders", label: "Purchase orders" }, { value: "suppliers", label: "Suppliers" }]} />
          <Btn variant="primary" onClick={() => setAdd(true)}><Plus size={15} /> New purchase</Btn>
        </>} />

      <Card pad={false}>
        {tab === "orders"
          ? <DataTable columns={pCols} rows={data.purchases} getKey={(p) => p.id} />
          : <DataTable columns={sCols} rows={data.suppliers} getKey={(s) => s.id} onRowClick={setSel} />}
      </Card>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ""}>
        {sel ? <SupplierDetail s={sel} /> : null}
      </Drawer>
      <AddPurchase open={add} onClose={() => setAdd(false)} />
    </div>
  );

  function SupplierDetail({ s }: { s: Supplier }) {
    const [payOpen, setPayOpen] = useState(false);
    const [amt, setAmt] = useState(s.outstanding);
    const orders = data.purchases.filter((p) => p.supplierId === s.id);
    const pay = () => {
      act((d) => { const x = d.suppliers.find((z) => z.id === s.id); if (x) x.outstanding = Math.max(0, x.outstanding - amt); }, `Paid ${inr(amt)} to ${s.name}`);
      setPayOpen(false);
    };
    return (
      <div className="space-y-5">
        <div className="rounded-[var(--r)] bg-[var(--panel-2)] p-4">
          <KeyVal k="City" v={s.city} /><KeyVal k="Phone" v={s.phone} /><KeyVal k="GSTIN" v={s.gstin} />
          <KeyVal k="Outstanding" v={<span style={{ color: s.outstanding ? "var(--bad)" : "var(--ok)" }}>{inr(s.outstanding)}</span>} />
        </div>
        {s.outstanding > 0 ? <Btn variant="primary" onClick={() => { setAmt(s.outstanding); setPayOpen(true); }}><IndianRupee size={14} /> Record payment to supplier</Btn> : null}
        <div>
          <SectionTitle>Purchase history</SectionTitle>
          <div className="space-y-2">
            {orders.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2 text-sm">
                <span>{fmtDate(p.date)} · {p.boxes} boxes</span><span className="flex items-center gap-2"><Money value={p.amount} /><StatusBadge status={p.status} /></span>
              </div>
            ))}
          </div>
        </div>
        <Modal open={payOpen} onClose={() => setPayOpen(false)} title={`Pay ${s.name}`}
          footer={<div className="flex justify-end gap-2"><Btn onClick={() => setPayOpen(false)}>Cancel</Btn><Btn variant="primary" onClick={pay}>Record payment</Btn></div>}>
          <Field label="Amount"><input type="number" className="erp-input" value={amt} onChange={(e) => setAmt(Math.max(0, +e.target.value))} /></Field>
        </Modal>
      </div>
    );
  }

  function AddPurchase({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [supplierId, setSupplierId] = useState(data.suppliers[0]?.id ?? "");
    const [boxes, setBoxes] = useState(100);
    const [amount, setAmount] = useState(150000);
    const submit = () => {
      act((d) => {
        d.purchases.unshift({ id: "pu" + Date.now(), supplierId, date: todayISO(), boxes, amount, status: "Ordered" });
        const sup = d.suppliers.find((x) => x.id === supplierId);
        if (sup) sup.outstanding += amount;
      }, `Raised purchase order to ${supplierName(supplierId)} for ${inr(amount)}`);
      onClose();
    };
    return (
      <Modal open={open} onClose={onClose} title="New purchase order"
        footer={<div className="flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={submit}>Raise order</Btn></div>}>
        <div className="space-y-3">
          <Field label="Supplier"><select className="erp-select" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>{data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Boxes"><input type="number" className="erp-input" value={boxes} onChange={(e) => setBoxes(+e.target.value)} /></Field>
            <Field label="Amount (₹)"><input type="number" className="erp-input" value={amount} onChange={(e) => setAmount(+e.target.value)} /></Field>
          </div>
        </div>
      </Modal>
    );
  }
}

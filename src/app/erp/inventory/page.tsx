"use client";

import { useMemo, useState } from "react";
import { Plus, Warehouse, PackagePlus, AlertTriangle } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Product, Batch } from "@/lib/erp/types";
import {
  PageHeader, Card, DataTable, Drawer, Modal, Segmented, SearchInput, Btn, Field,
  Badge, StatusBadge, Money, KeyVal, SectionTitle, type Column,
} from "@/components/erp/ui";
import { ProductThumb } from "@/components/erp/product-thumb";
import { productStock, batchStock, brandName, byId, stockValuation, damagedBoxes, LOW_STOCK } from "@/lib/erp/metrics";
import { inr, fmtDate, todayISO } from "@/lib/erp/format";

type Tab = "catalogue" | "batches" | "godowns";
type MoveType = "Inward" | "Outward" | "Reserve" | "Release" | "Damage" | "Transfer";

export default function InventoryPage() {
  const { data, hydrated, act } = useErp();
  const [tab, setTab] = useState<Tab>("catalogue");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [brand, setBrand] = useState("All");
  const [selected, setSelected] = useState<Product | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [move, setMove] = useState<Batch | null>(null);

  const cats = ["All", ...new Set(data.products.map((p) => p.category))];
  const brands = ["All", ...data.brands.map((b) => b.name)];

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return data.products.filter((p) => {
      if (cat !== "All" && p.category !== cat) return false;
      if (brand !== "All" && brandName(data, p.brandId) !== brand) return false;
      if (!t) return true;
      return [p.name, p.sku, p.material, p.size, p.finish].some((f) => f.toLowerCase().includes(t));
    });
  }, [data, q, cat, brand]);

  if (!hydrated) return null;

  const applyMove = (b: Batch, type: MoveType, n: number, targetGodown?: string) => {
    act((d) => {
      const batch = d.batches.find((x) => x.id === b.id);
      if (!batch) return;
      const avail = batchStock(batch);
      if (type === "Inward") batch.qtyBoxes += n;
      else if (type === "Outward") batch.qtyBoxes = Math.max(batch.reservedBoxes + batch.damagedBoxes, batch.qtyBoxes - n);
      else if (type === "Reserve") batch.reservedBoxes += Math.min(n, avail);
      else if (type === "Release") batch.reservedBoxes = Math.max(0, batch.reservedBoxes - n);
      else if (type === "Damage") batch.damagedBoxes += Math.min(n, avail);
      else if (type === "Transfer" && targetGodown) {
        const moved = Math.min(n, avail);
        batch.qtyBoxes -= moved;
        d.batches.push({
          ...batch,
          id: `${batch.productId}-t${Date.now()}`,
          godownId: targetGodown,
          qtyBoxes: moved,
          reservedBoxes: 0,
          damagedBoxes: 0,
        });
      }
    }, `${type} ${n} boxes · batch ${b.batchNo}`);
    setMove(null);
  };

  return (
    <div className="erp-fade">
      <PageHeader
        title="Inventory"
        subtitle={`${data.products.length} products · ${inr(stockValuation(data))} at cost · ${damagedBoxes(data)} boxes damaged`}
        actions={
          <>
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "catalogue", label: "Catalogue" },
                { value: "batches", label: "Batches" },
                { value: "godowns", label: "Godowns" },
              ]}
            />
            <Btn variant="primary" onClick={() => setAddOpen(true)}><PackagePlus size={15} /> Add stock</Btn>
          </>
        }
      />

      {tab === "catalogue" ? (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="w-full sm:w-64"><SearchInput value={q} onChange={setQ} placeholder="Search tiles, SKU, finish…" /></div>
            <select className="erp-select w-auto" value={cat} onChange={(e) => setCat(e.target.value)}>
              {cats.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className="erp-select w-auto" value={brand} onChange={(e) => setBrand(e.target.value)}>
              {brands.map((b) => <option key={b}>{b}</option>)}
            </select>
            <span className="erp-faint ml-auto text-xs">{filtered.length} products</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((p) => {
              const s = productStock(data, p.id);
              return (
                <button key={p.id} onClick={() => setSelected(p)} className="erp-card group overflow-hidden text-left transition hover:-translate-y-0.5">
                  <ProductThumb product={p} ratio="4 / 3" sizes="(max-width:640px) 45vw, 220px" />
                  <div className="p-3">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="erp-faint truncate text-xs">{brandName(data, p.brandId)} · {p.size}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <Money value={p.pricePerBox} className="text-sm font-semibold" />
                      <Badge tone={s.available <= 5 ? "bad" : s.available <= LOW_STOCK ? "warn" : "ok"}>{s.available} bx</Badge>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {tab === "batches" ? <BatchesTable onMove={setMove} /> : null}
      {tab === "godowns" ? <Godowns /> : null}

      {/* Product drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ""} wide>
        {selected ? <ProductDetail product={selected} onMove={setMove} /> : null}
      </Drawer>

      {/* Add-stock modal */}
      <AddStockModal open={addOpen} onClose={() => setAddOpen(false)} />

      {/* Move modal */}
      {move ? <MoveModal batch={move} onClose={() => setMove(null)} onApply={applyMove} /> : null}
    </div>
  );
}

/* ---- Product detail ---- */
function ProductDetail({ product, onMove }: { product: Product; onMove: (b: Batch) => void }) {
  const { data } = useErp();
  const s = productStock(data, product.id);
  const bs = data.batches.filter((b) => b.productId === product.id);
  const projects = data.projects.filter((p) => p.productIds.includes(product.id));

  return (
    <div className="space-y-5">
      <ProductThumb product={product} ratio="16 / 9" sizes="700px" />
      <div className="grid grid-cols-2 gap-4">
        <div>
          <KeyVal k="SKU" v={product.sku} />
          <KeyVal k="Brand" v={brandName(data, product.brandId)} />
          <KeyVal k="Category" v={product.category} />
          <KeyVal k="Material" v={product.material} />
        </div>
        <div>
          <KeyVal k="Size" v={product.size} />
          <KeyVal k="Finish" v={product.finish} />
          <KeyVal k="Coverage" v={`${product.boxCoverageSqft} sqft/box`} />
          <KeyVal k="Pieces" v={`${product.piecesPerBox}/box`} />
        </div>
      </div>
      <div className="flex items-center justify-between rounded-[var(--r)] bg-[var(--panel-2)] px-4 py-3">
        <span className="text-sm">Price per box</span>
        <Money value={product.pricePerBox} className="text-lg font-semibold" />
      </div>

      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          ["On hand", s.onHand, "neutral"],
          ["Reserved", s.reserved, "info"],
          ["Damaged", s.damaged, "bad"],
          ["Available", s.available, "ok"],
        ].map(([l, v, tone]) => (
          <div key={l as string} className="erp-card erp-pad">
            <div className="erp-num text-xl font-semibold">{v as number}</div>
            <div className="erp-faint mt-1 text-[0.65rem] uppercase tracking-wide">{l as string}</div>
          </div>
        ))}
      </div>

      <div>
        <SectionTitle>Batches ({bs.length})</SectionTitle>
        <div className="space-y-2">
          {bs.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-3 rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2.5 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{b.batchNo}</p>
                <p className="erp-faint text-xs">{byId(data.godowns, b.godownId)?.name} · Rack {b.rack} · {b.shade}/{b.calibre}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="ok">{batchStock(b)} free</Badge>
                <Btn sm onClick={() => onMove(b)}>Move</Btn>
              </div>
            </div>
          ))}
        </div>
      </div>

      {projects.length ? (
        <div>
          <SectionTitle>Installed in {projects.length} project{projects.length > 1 ? "s" : ""}</SectionTitle>
          <ul className="space-y-1 text-sm">
            {projects.map((p) => <li key={p.id} className="erp-muted">• {p.title}</li>)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/* ---- Batches table ---- */
function BatchesTable({ onMove }: { onMove: (b: Batch) => void }) {
  const { data } = useErp();
  const [q, setQ] = useState("");
  const rows = data.batches.filter((b) => {
    const p = byId(data.products, b.productId);
    const t = q.toLowerCase();
    return !t || p?.name.toLowerCase().includes(t) || b.batchNo.toLowerCase().includes(t);
  });
  const cols: Column<Batch>[] = [
    { key: "batch", label: "Batch", render: (b) => <span className="font-medium">{b.batchNo}</span> },
    { key: "product", label: "Product", render: (b) => byId(data.products, b.productId)?.name ?? "—" },
    { key: "godown", label: "Godown / Rack", render: (b) => <span className="erp-muted">{byId(data.godowns, b.godownId)?.name} · {b.rack}</span> },
    { key: "shade", label: "Shade / Cal.", render: (b) => `${b.shade} / ${b.calibre}` },
    { key: "qty", label: "On hand", align: "right", render: (b) => <span className="erp-num">{b.qtyBoxes}</span> },
    { key: "res", label: "Reserved", align: "right", render: (b) => <span className="erp-num">{b.reservedBoxes}</span> },
    { key: "dmg", label: "Damaged", align: "right", render: (b) => b.damagedBoxes ? <Badge tone="bad">{b.damagedBoxes}</Badge> : <span className="erp-faint">0</span> },
    { key: "free", label: "Free", align: "right", render: (b) => <span className="erp-num font-medium">{batchStock(b)}</span> },
    { key: "recv", label: "Received", render: (b) => <span className="erp-faint">{fmtDate(b.receivedOn)}</span> },
    { key: "act", label: "", align: "right", render: (b) => <Btn sm onClick={() => onMove(b)}>Move</Btn> },
  ];
  return (
    <Card pad={false}>
      <div className="p-3"><div className="w-full sm:w-72"><SearchInput value={q} onChange={setQ} placeholder="Search batches…" /></div></div>
      <DataTable columns={cols} rows={rows} getKey={(b) => b.id} />
    </Card>
  );
}

/* ---- Godowns ---- */
function Godowns() {
  const { data } = useErp();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {data.godowns.map((g) => {
        const bs = data.batches.filter((b) => b.godownId === g.id);
        const boxes = bs.reduce((s, b) => s + b.qtyBoxes, 0);
        const dmg = bs.reduce((s, b) => s + b.damagedBoxes, 0);
        const prods = new Set(bs.map((b) => b.productId)).size;
        const racks = [...new Set(bs.map((b) => b.rack))].sort();
        return (
          <Card key={g.id}>
            <div className="flex items-center gap-2">
              <Warehouse size={18} style={{ color: "var(--accent)" }} />
              <div>
                <p className="font-semibold">{g.name}</p>
                <p className="erp-faint text-xs">{g.area}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div><div className="erp-num text-lg font-semibold">{boxes}</div><div className="erp-faint text-[0.6rem] uppercase">Boxes</div></div>
              <div><div className="erp-num text-lg font-semibold">{prods}</div><div className="erp-faint text-[0.6rem] uppercase">Products</div></div>
              <div><div className="erp-num text-lg font-semibold" style={{ color: dmg ? "var(--bad)" : undefined }}>{dmg}</div><div className="erp-faint text-[0.6rem] uppercase">Damaged</div></div>
            </div>
            <p className="erp-faint mt-4 text-xs">Racks in use</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {racks.map((r) => <span key={r} className="erp-badge erp-neutral">{r}</span>)}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ---- Move modal ---- */
function MoveModal({ batch, onClose, onApply }: { batch: Batch; onClose: () => void; onApply: (b: Batch, t: MoveType, n: number, g?: string) => void }) {
  const { data } = useErp();
  const [type, setType] = useState<MoveType>("Inward");
  const [n, setN] = useState(10);
  const [target, setTarget] = useState(data.godowns.find((g) => g.id !== batch.godownId)?.id ?? data.godowns[0].id);
  const p = byId(data.products, batch.productId);
  return (
    <Modal
      open
      onClose={onClose}
      title={`Move stock · ${batch.batchNo}`}
      footer={
        <div className="flex justify-end gap-2">
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" disabled={n <= 0} onClick={() => onApply(batch, type, n, target)}>Apply {type}</Btn>
        </div>
      }
    >
      <p className="erp-muted mb-4 text-sm">{p?.name} · {batchStock(batch)} boxes free in {byId(data.godowns, batch.godownId)?.name}</p>
      <div className="space-y-3">
        <Field label="Movement">
          <select className="erp-select" value={type} onChange={(e) => setType(e.target.value as MoveType)}>
            {["Inward", "Outward", "Reserve", "Release", "Damage", "Transfer"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Boxes">
          <input type="number" min={1} className="erp-input" value={n} onChange={(e) => setN(Math.max(0, +e.target.value))} />
        </Field>
        {type === "Transfer" ? (
          <Field label="To godown">
            <select className="erp-select" value={target} onChange={(e) => setTarget(e.target.value)}>
              {data.godowns.filter((g) => g.id !== batch.godownId).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </Field>
        ) : null}
      </div>
    </Modal>
  );
}

/* ---- Add-stock modal (new batch / inward) ---- */
function AddStockModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, act } = useErp();
  const [productId, setProductId] = useState(data.products[0]?.id ?? "");
  const [godownId, setGodownId] = useState(data.godowns[0]?.id ?? "");
  const [qty, setQty] = useState(50);
  const [rack, setRack] = useState("R1-A");
  const p = byId(data.products, productId);

  const submit = () => {
    act((d) => {
      const prod = byId(d.products, productId);
      d.batches.push({
        id: `${productId}-n${Date.now()}`,
        productId,
        batchNo: `BT${todayISO().replace(/-/g, "").slice(2)}-${Math.floor(Math.random() * 90 + 10)}`,
        godownId,
        rack,
        shade: "SH-A1",
        calibre: "C1",
        qtyBoxes: qty,
        reservedBoxes: 0,
        damagedBoxes: 0,
        costPerBox: Math.round((prod?.pricePerBox ?? 500) * 0.72),
        receivedOn: todayISO(),
      });
    }, `Stock inward: ${qty} boxes of ${p?.name}`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add stock (inward)"
      footer={
        <div className="flex justify-end gap-2">
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" disabled={qty <= 0} onClick={submit}><Plus size={14} /> Receive stock</Btn>
        </div>
      }
    >
      <div className="space-y-3">
        <Field label="Product">
          <select className="erp-select" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.sku}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Godown">
            <select className="erp-select" value={godownId} onChange={(e) => setGodownId(e.target.value)}>
              {data.godowns.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </Field>
          <Field label="Rack"><input className="erp-input" value={rack} onChange={(e) => setRack(e.target.value)} /></Field>
        </div>
        <Field label="Boxes received"><input type="number" min={1} className="erp-input" value={qty} onChange={(e) => setQty(Math.max(0, +e.target.value))} /></Field>
      </div>
    </Modal>
  );
}

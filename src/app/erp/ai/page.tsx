"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Sparkles, Search, ImageIcon, Bot, Layers, PackageSearch, TrendingDown, RefreshCw, Info, SendHorizontal } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Product } from "@/lib/erp/types";
import { PageHeader, Card, Segmented, Btn, Badge, Money, SectionTitle, EmptyState } from "@/components/erp/ui";
import { ProductThumb } from "@/components/erp/product-thumb";
import { productStock, brandName, productPhoto, LOW_STOCK } from "@/lib/erp/metrics";
import { photos } from "@/lib/images";
import { inr } from "@/lib/erp/format";

export default function AiPage() {
  const { data, hydrated } = useErp();
  const [tab, setTab] = useState<"search" | "assistant" | "visualizer" | "insights">("search");
  if (!hydrated) return null;

  return (
    <div className="erp-fade">
      <PageHeader title="AI Studio" subtitle="Natural-language search, a sales assistant, a tile visualizer and smart stock insights."
        actions={<Segmented value={tab} onChange={setTab} options={[
          { value: "search", label: "Smart search" }, { value: "assistant", label: "Assistant" },
          { value: "visualizer", label: "Visualizer" }, { value: "insights", label: "Insights" },
        ]} />} />

      <div className="mb-4 flex items-start gap-2 rounded-[var(--r)] p-3 text-xs" style={{ background: "var(--info-bg)", color: "var(--info)" }}>
        <Info size={15} className="mt-0.5 shrink-0" />
        <span>These features are simulated on-device against the showroom catalogue — no external AI service is called.</span>
      </div>

      {tab === "search" ? <SmartSearch /> : null}
      {tab === "assistant" ? <Assistant /> : null}
      {tab === "visualizer" ? <Visualizer /> : null}
      {tab === "insights" ? <Insights /> : null}
    </div>
  );

  /* ---- Natural-language + image search ---- */
  function SmartSearch() {
    const [query, setQuery] = useState("");
    const [imgMode, setImgMode] = useState<string | null>(null);

    const results = useMemo(() => rankProducts(data.products, query, (id) => brandName(data, id)), [query]);
    const roomSamples = [
      { key: "spaceLiving" as const, label: "Living room" },
      { key: "spaceBath" as const, label: "Bathroom" },
      { key: "spaceKitchen" as const, label: "Kitchen" },
    ];
    const imgResults = imgMode ? data.products.filter((p) => matchRoom(p, imgMode)).slice(0, 6) : [];

    return (
      <div className="space-y-4">
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><Search size={15} /> Describe what you need</span></SectionTitle>
          <input className="erp-input" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. "glossy white marble floor under 1000" or "anti-skid outdoor tile"' />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["glossy white marble", "wood-look bedroom floor", "anti-skid outdoor", "matt grey under 700", "bathroom wall ceramic"].map((s) => (
              <button key={s} onClick={() => setQuery(s)} className="erp-badge erp-neutral hover:bg-[var(--panel-3)]">{s}</button>
            ))}
          </div>
          {query ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {results.map(({ p, reasons }) => (
                <div key={p.id} className="erp-card !p-0 overflow-hidden">
                  <ProductThumb product={p} ratio="4/3" sizes="200px" />
                  <div className="p-2.5">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <Money value={p.pricePerBox} className="erp-faint text-xs" />
                    <div className="mt-1 flex flex-wrap gap-1">{reasons.map((r) => <span key={r} className="erp-badge erp-ok !py-0 !text-[0.6rem]" >{r}</span>)}</div>
                  </div>
                </div>
              ))}
              {results.length === 0 ? <p className="erp-faint col-span-full text-sm">No close matches — try fewer words.</p> : null}
            </div>
          ) : null}
        </Card>

        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><ImageIcon size={15} /> Search by room photo</span></SectionTitle>
          <p className="erp-faint mb-3 text-xs">Pick a reference room — the catalogue is matched to tiles that suit it.</p>
          <div className="grid grid-cols-3 gap-2">
            {roomSamples.map((r) => (
              <button key={r.key} onClick={() => setImgMode(r.label)} className="relative aspect-video overflow-hidden rounded-[var(--r-sm)]" style={{ outline: imgMode === r.label ? "2px solid var(--accent)" : "1px solid var(--line)" }}>
                <Image src={photos[r.key].src} alt={r.label} fill sizes="200px" quality={60} className="object-cover" />
                <span className="absolute bottom-1 left-1 rounded bg-black/55 px-1.5 py-0.5 text-[0.65rem] text-white">{r.label}</span>
              </button>
            ))}
          </div>
          {imgMode ? (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {imgResults.map((p) => <div key={p.id}><ProductThumb product={p} ratio="1/1" sizes="120px" /><p className="mt-1 truncate text-xs">{p.name}</p></div>)}
            </div>
          ) : null}
        </Card>
      </div>
    );
  }

  /* ---- Sales assistant ---- */
  function Assistant() {
    const [log, setLog] = useState<{ role: "user" | "bot"; node: React.ReactNode }[]>([
      { role: "bot", node: <>Hi! I can help with stock, best sellers, recommendations and reorders. Try a question below.</> },
    ]);
    const [input, setInput] = useState("");
    const suggestions = ["What's running low on stock?", "Show best-selling tiles", "Recommend tiles for a small bathroom", "Which stock is dead?", "What should I reorder?"];

    const ask = (q: string) => {
      if (!q.trim()) return;
      setLog((l) => [...l, { role: "user", node: q }, { role: "bot", node: answer(q) }]);
      setInput("");
    };

    const answer = (q: string): React.ReactNode => {
      const t = q.toLowerCase();
      if (/low|running out|short/.test(t)) {
        const low = data.products.map((p) => ({ p, a: productStock(data, p.id).available })).filter((x) => x.a <= LOW_STOCK).slice(0, 5);
        return <ProdList intro="These are below the reorder level:" items={low.map((x) => ({ p: x.p, note: `${x.a} boxes` }))} />;
      }
      if (/best|top|selling|popular/.test(t)) {
        const top = data.quotations.flatMap((qq) => qq.lines).reduce((m, l) => m.set(l.productId, (m.get(l.productId) ?? 0) + l.boxes), new Map<string, number>());
        const items = [...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ p: data.products.find((p) => p.id === id)!, note: `${n} boxes quoted` })).filter((x) => x.p);
        return <ProdList intro="Your top movers:" items={items} />;
      }
      if (/bathroom|small|bath/.test(t)) {
        const items = data.products.filter((p) => p.category === "Bathroom" || p.category === "Wall").slice(0, 4).map((p) => ({ p, note: p.finish }));
        return <ProdList intro="Good picks for a compact bathroom — one calm family holds consistently:" items={items} />;
      }
      if (/dead|slow|not moving/.test(t)) {
        return <ProdList intro="Dead / slow-moving (old stock, not quoted recently):" items={deadStock(data).slice(0, 5).map((p) => ({ p, note: "aged stock" }))} />;
      }
      if (/reorder|buy|purchase|order more/.test(t)) {
        const items = data.products.map((p) => ({ p, a: productStock(data, p.id).available })).filter((x) => x.a <= LOW_STOCK).slice(0, 5).map((x) => ({ p: x.p, note: `order ~${Math.max(40 - x.a, 20)} boxes` }));
        return <ProdList intro="Suggested reorders:" items={items} />;
      }
      return <>I can answer about low stock, best sellers, bathroom/room recommendations, dead stock and reorders. Pick a suggestion to see it in action.</>;
    };

    return (
      <Card>
        <SectionTitle><span className="inline-flex items-center gap-2"><Bot size={15} /> Sales assistant</span></SectionTitle>
        <div className="erp-scroll max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {log.map((m, i) => (
            <div key={i} className={m.role === "user" ? "ml-auto max-w-[80%]" : "max-w-[90%]"}>
              <div className={`rounded-[var(--r)] px-3 py-2 text-sm ${m.role === "user" ? "bg-[var(--color-espresso)] text-[var(--color-ivory)]" : "bg-[var(--panel-2)]"}`}>{m.node}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {suggestions.map((s) => <button key={s} onClick={() => ask(s)} className="erp-badge erp-neutral hover:bg-[var(--panel-3)]">{s}</button>)}
        </div>
        <div className="mt-2 flex gap-2">
          <input className="erp-input" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask(input)} placeholder="Ask the assistant…" />
          <Btn variant="primary" onClick={() => ask(input)}><SendHorizontal size={15} /></Btn>
        </div>
      </Card>
    );
  }

  /* ---- Visualizer ---- */
  function Visualizer() {
    const rooms = [
      { key: "spaceLiving" as const, label: "Living room" },
      { key: "roomBathA" as const, label: "Bathroom" },
      { key: "roomKitchenA" as const, label: "Kitchen" },
    ];
    const [room, setRoom] = useState(rooms[0].key);
    const floorTiles = data.products.filter((p) => p.category === "Floor" || p.category === "Commercial").slice(0, 10);
    const [tile, setTile] = useState<Product>(floorTiles[0]);
    const swatch = productPhoto(tile);

    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Card pad={false} className="overflow-hidden">
          <div className="relative aspect-[16/11]">
            <Image src={photos[room].src} alt="room" fill sizes="800px" quality={72} className="object-cover" />
            {/* simulated tiled floor overlay */}
            <div className="absolute inset-x-0 bottom-0 h-[42%]" style={{
              backgroundImage: `url(${swatch.src}?auto=compress&cs=tinysrgb&w=300)`,
              backgroundSize: "90px 68px",
              backgroundRepeat: "repeat",
              transform: "perspective(420px) rotateX(58deg)",
              transformOrigin: "bottom",
              opacity: 0.9,
              maskImage: "linear-gradient(to bottom, transparent, #000 40%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 40%)",
            }} />
            <div className="absolute left-3 top-3 flex gap-1.5">
              {rooms.map((r) => <button key={r.key} onClick={() => setRoom(r.key)} className="rounded bg-black/55 px-2 py-1 text-[0.65rem] text-white" style={{ outline: room === r.key ? "1.5px solid white" : "none" }}>{r.label}</button>)}
            </div>
            <span className="absolute bottom-2 right-2 rounded bg-black/55 px-2 py-0.5 text-[0.6rem] text-white">Simulated preview</span>
          </div>
          <div className="flex items-center justify-between p-3">
            <div><p className="text-sm font-medium">{tile.name}</p><p className="erp-faint text-xs">{brandName(data, tile.brandId)} · {tile.size} · {tile.finish}</p></div>
            <Money value={tile.pricePerBox} className="font-semibold" />
          </div>
        </Card>
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><Layers size={15} /> Choose a tile</span></SectionTitle>
          <div className="erp-scroll grid max-h-[460px] grid-cols-3 gap-2 overflow-y-auto">
            {floorTiles.map((p) => (
              <button key={p.id} onClick={() => setTile(p)} className="overflow-hidden rounded-[var(--r-sm)]" style={{ outline: tile.id === p.id ? "2px solid var(--accent)" : "1px solid var(--line)" }}>
                <ProductThumb product={p} ratio="1/1" sizes="90px" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  /* ---- Insights ---- */
  function Insights() {
    const low = data.products.map((p) => ({ p, a: productStock(data, p.id).available })).filter((x) => x.a <= LOW_STOCK).sort((a, b) => a.a - b.a);
    const dead = deadStock(data);
    const over = data.products.map((p) => ({ p, a: productStock(data, p.id).available })).filter((x) => x.a > 90).sort((a, b) => b.a - a.a).slice(0, 5);

    return (
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><PackageSearch size={15} style={{ color: "var(--warn)" }} /> Reorder now</span></SectionTitle>
          {low.length ? low.slice(0, 7).map(({ p, a }) => (
            <div key={p.id} className="flex items-center justify-between py-1.5 text-sm"><span className="truncate">{p.name}</span><Badge tone={a <= 5 ? "bad" : "warn"}>order ~{Math.max(40 - a, 20)}</Badge></div>
          )) : <EmptyState title="Nothing to reorder" />}
        </Card>
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><TrendingDown size={15} style={{ color: "var(--bad)" }} /> Dead stock</span></SectionTitle>
          {dead.length ? dead.slice(0, 7).map((p) => (
            <div key={p.id} className="flex items-center justify-between py-1.5 text-sm"><span className="truncate">{p.name}</span><span className="erp-faint text-xs">{productStock(data, p.id).available} bx idle</span></div>
          )) : <EmptyState title="No dead stock" />}
        </Card>
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><RefreshCw size={15} /> Overstock to push</span></SectionTitle>
          {over.map(({ p, a }) => (
            <div key={p.id} className="flex items-center justify-between py-1.5 text-sm"><span className="truncate">{p.name}</span><Badge tone="info">{a} boxes</Badge></div>
          ))}
        </Card>
      </div>
    );
  }
}

/* ---- helpers ---- */
function ProdList({ intro, items }: { intro: string; items: { p: Product; note?: string }[] }) {
  return (
    <div>
      <p className="mb-2">{intro}</p>
      <div className="space-y-1.5">
        {items.map(({ p, note }) => (
          <div key={p.id} className="flex items-center gap-2 rounded-[var(--r-sm)] bg-[var(--panel)] p-1.5">
            <div className="w-8 shrink-0"><ProductThumb product={p} ratio="1/1" sizes="40px" /></div>
            <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
            {note ? <span className="erp-faint text-xs">{note}</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

const MATERIAL_WORDS = ["marble", "stone", "wood", "concrete", "terrazzo", "ceramic", "plaster"];
const FINISH_WORDS = ["glossy", "matt", "matte", "rustic", "polished", "satin", "anti-skid"];
const CAT_WORDS: Record<string, string> = { floor: "Floor", wall: "Wall", bathroom: "Bathroom", bath: "Bathroom", kitchen: "Kitchen", outdoor: "Outdoor", living: "Floor", commercial: "Commercial" };

function rankProducts(products: Product[], query: string, _brand: (id: string) => string) {
  const t = query.toLowerCase();
  if (!t.trim()) return [];
  const priceMatch = t.match(/(?:under|below|less than)\s*₹?\s*(\d+)/);
  const maxPrice = priceMatch ? +priceMatch[1] : null;
  const words = t.split(/\s+/);

  return products
    .map((p) => {
      const reasons: string[] = [];
      const hay = `${p.name} ${p.material} ${p.finish} ${p.category} ${p.tags.join(" ")}`.toLowerCase();
      MATERIAL_WORDS.forEach((w) => { if (t.includes(w) && hay.includes(w)) reasons.push(w); });
      FINISH_WORDS.forEach((w) => { if (t.includes(w) && hay.includes(w.replace("matte", "matt"))) reasons.push(p.finish.toLowerCase()); });
      Object.entries(CAT_WORDS).forEach(([w, cat]) => { if (t.includes(w) && p.category === cat) reasons.push(cat.toLowerCase()); });
      p.tags.forEach((tag) => { if (words.includes(tag)) reasons.push(tag); });
      if (maxPrice && p.pricePerBox <= maxPrice) reasons.push(`≤ ${inr(maxPrice)}`);
      if (maxPrice && p.pricePerBox > maxPrice) return { p, score: -1, reasons: [] as string[] };
      return { p, score: new Set(reasons).size, reasons: [...new Set(reasons)].slice(0, 3) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

function matchRoom(p: Product, room: string): boolean {
  if (room === "Bathroom") return p.category === "Bathroom" || p.category === "Wall";
  if (room === "Kitchen") return p.category === "Kitchen" || p.material === "Terrazzo";
  return p.category === "Floor" || p.category === "Commercial";
}

function deadStock(data: ReturnType<typeof useErp>["data"]): Product[] {
  const quoted = new Set(data.quotations.flatMap((q) => q.lines.map((l) => l.productId)));
  const cutoff = Date.now() - 90 * 86400000;
  return data.products.filter((p) => {
    const bs = data.batches.filter((b) => b.productId === p.id);
    const oldest = bs.length ? Math.min(...bs.map((b) => new Date(b.receivedOn).getTime())) : Date.now();
    const onHand = bs.reduce((s, b) => s + b.qtyBoxes, 0);
    return !quoted.has(p.id) && oldest < cutoff && onHand > 20;
  });
}

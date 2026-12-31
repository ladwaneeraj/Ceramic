"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { MapPin, Ruler } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Project } from "@/lib/erp/types";
import { PageHeader, Card, Drawer, SearchInput, Badge, SectionTitle } from "@/components/erp/ui";
import { ProductThumb } from "@/components/erp/product-thumb";
import { byId } from "@/lib/erp/metrics";
import { photos } from "@/lib/images";
import { fmtDate } from "@/lib/erp/format";

const ROOMS: (Project["room"] | "All")[] = ["All", "Living", "Bathroom", "Kitchen", "Bedroom", "Exterior", "Commercial"];

export default function GalleryPage() {
  const { data, hydrated } = useErp();
  const [room, setRoom] = useState<Project["room"] | "All">("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Project | null>(null);
  if (!hydrated) return null;

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return data.projects.filter((p) => {
      if (room !== "All" && p.room !== room) return false;
      if (!t) return true;
      if (p.title.toLowerCase().includes(t) || p.client.toLowerCase().includes(t)) return true;
      // Search a tile → show projects that used it.
      return p.productIds.some((id) => {
        const pr = byId(data.products, id);
        return pr && (pr.name.toLowerCase().includes(t) || pr.sku.toLowerCase().includes(t) || pr.material.toLowerCase().includes(t));
      });
    });
  }, [data, room, q]);

  return (
    <div className="erp-fade">
      <PageHeader title="Project Gallery" subtitle="Completed installations linked to the exact tiles used. Search a tile to see where it has been laid." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-72"><SearchInput value={q} onChange={setQ} placeholder="Search tile, SKU or project…" /></div>
        <div className="erp-seg flex-wrap">
          {ROOMS.map((r) => <button key={r} data-active={r === room} onClick={() => setRoom(r)}>{r}</button>)}
        </div>
        <span className="erp-faint ml-auto text-xs">{filtered.length} projects</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <button key={p.id} onClick={() => setSel(p)} className="erp-card group overflow-hidden text-left transition hover:-translate-y-0.5">
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--panel-3)]">
              <Image src={photos[p.photoKey].src} alt={photos[p.photoKey].alt} fill sizes="(max-width:640px) 100vw, 380px" quality={72} className="object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute left-3 top-3"><Badge tone="neutral" dot={false}>{p.room}</Badge></span>
            </div>
            <div className="p-4">
              <p className="font-medium">{p.title}</p>
              <p className="erp-faint mt-0.5 flex items-center gap-1.5 text-xs"><MapPin size={12} /> {p.client} · {p.area}</p>
            </div>
          </button>
        ))}
      </div>
      {filtered.length === 0 ? <Card><p className="erp-faint text-sm">No projects match that search.</p></Card> : null}

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.title ?? ""} wide>
        {sel ? <ProjectDetail p={sel} /> : null}
      </Drawer>
    </div>
  );

  function ProjectDetail({ p }: { p: Project }) {
    const prods = p.productIds.map((id) => byId(data.products, id)).filter(Boolean);
    return (
      <div className="space-y-5">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--r)] bg-[var(--panel-3)]">
          <Image src={photos[p.photoKey].src} alt={photos[p.photoKey].alt} fill sizes="700px" quality={74} className="object-cover" />
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <Badge tone="neutral" dot={false}>{p.room}</Badge>
          <span className="erp-muted flex items-center gap-1.5"><MapPin size={13} /> {p.client}</span>
          <span className="erp-muted flex items-center gap-1.5"><Ruler size={13} /> {p.area}</span>
          <span className="erp-faint">Completed {fmtDate(p.completedOn)}</span>
        </div>
        <p className="prose-body text-sm leading-relaxed">{p.note}</p>

        {p.galleryKeys.length > 1 ? (
          <div className="grid grid-cols-3 gap-2">
            {p.galleryKeys.map((k) => (
              <div key={k} className="relative aspect-square overflow-hidden rounded-[var(--r-sm)] bg-[var(--panel-3)]">
                <Image src={photos[k].src} alt={photos[k].alt} fill sizes="200px" quality={70} className="object-cover" />
              </div>
            ))}
          </div>
        ) : null}

        <div>
          <SectionTitle>Tiles used in this project</SectionTitle>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {prods.map((pr) => pr ? (
              <div key={pr.id} className="flex items-center gap-2 rounded-[var(--r-sm)] border border-[var(--line)] p-2">
                <div className="w-12 shrink-0"><ProductThumb product={pr} ratio="1/1" sizes="60px" /></div>
                <div className="min-w-0"><p className="truncate text-sm font-medium">{pr.name}</p><p className="erp-faint text-xs">{pr.sku}</p></div>
              </div>
            ) : null)}
          </div>
        </div>
      </div>
    );
  }
}

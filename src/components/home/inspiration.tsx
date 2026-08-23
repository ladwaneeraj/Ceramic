"use client";

import Image from "next/image";
import { useState } from "react";
import { rooms } from "@/lib/site";
import { ArrowLink, Eyebrow } from "@/components/ui";

export function Inspiration() {
  const [active, setActive] = useState(0);
  const room = rooms[active];

  return (
    <section className="bg-ivory py-24 md:py-36" aria-labelledby="inspiration-title">
      <div className="shell">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div data-reveal="">
              <Eyebrow>Inspiration</Eyebrow>
            </div>
            <h2
              id="inspiration-title"
              className="display d-1 mt-7"
              data-reveal=""
              style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            >
              See it in a space.
            </h2>
          </div>
          <div className="shrink-0 pb-2" data-reveal="">
            <ArrowLink href="/inspiration/">Browse every room</ArrowLink>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Room types"
          className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-b border-ink/10 pb-5"
          data-reveal=""
        >
          {rooms.map((r, i) => (
            <button
              key={r.key}
              role="tab"
              type="button"
              id={`room-tab-${r.key}`}
              aria-selected={i === active}
              aria-controls={`room-panel-${r.key}`}
              onClick={() => setActive(i)}
              className={[
                "text-[0.78rem] uppercase tracking-[0.16em] transition-colors duration-500",
                i === active ? "text-ink" : "text-ink/60 hover:text-ink/70",
              ].join(" ")}
            >
              {r.name}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={`room-panel-${room.key}`}
          aria-labelledby={`room-tab-${room.key}`}
          key={room.key}
          className="mt-12 animate-[fadeIn_0.9s_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          <p className="max-w-xl text-[0.95rem] leading-relaxed text-ink/65">{room.note}</p>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="media" style={{ aspectRatio: "4 / 3" }}>
                <Image
                  src={room.photos[0].src}
                  alt={room.photos[0].alt}
                  fill
                  quality={76}
                  sizes="(min-width: 1024px) 56vw, 92vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="grid gap-6 lg:col-span-5">
              {room.photos.slice(1, 3).map((p) => (
                <div key={p.src} className="media" style={{ aspectRatio: "16 / 11" }}>
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    quality={74}
                    sizes="(min-width: 1024px) 38vw, 92vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 text-[0.7rem] text-ink/60">
            Reference photography from Pexels, not photographs of the studio.
          </p>
        </div>
      </div>
    </section>
  );
}

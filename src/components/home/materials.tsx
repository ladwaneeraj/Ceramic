"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { materials } from "@/lib/site";
import { Eyebrow } from "@/components/ui";

/**
 * A native horizontal scroller rather than a pinned, scroll-hijacked
 * track. It keeps keyboard navigation, trackpad and touch behaviour
 * intact, and it does not fight the browser. The arrows are there for
 * mouse users who have no obvious way to scroll sideways.
 */
export function Materials() {
  const track = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft > max - 8);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const nudge = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: step * dir, behavior: "smooth" });
  };

  return (
    <section className="bg-charcoal py-24 text-ivory md:py-36" aria-labelledby="materials-title">
      <div className="shell">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div data-reveal="">
              <Eyebrow className="text-ivory/60">Material experience</Eyebrow>
            </div>
            <h2
              id="materials-title"
              className="display d-1 mt-7"
              data-reveal=""
              style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            >
              Touch the Material. Imagine the Space.
            </h2>
            <p
              className="mt-7 max-w-lg text-[0.95rem] leading-relaxed text-ivory/60"
              data-reveal=""
              style={{ "--reveal-delay": "150ms" } as React.CSSProperties}
            >
              Six families of surface, and what each one tends to be good at. The
              descriptions are about character, not specification. For the technical
              detail, come and handle the piece.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 lg:flex" data-reveal="">
            <button
              type="button"
              onClick={() => nudge(-1)}
              disabled={atStart}
              aria-label="Previous materials"
              className="flex h-12 w-12 items-center justify-center border border-ivory/25 text-ivory transition-all duration-500 hover:bg-ivory hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-ivory"
            >
              <span aria-hidden>&#8592;</span>
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              disabled={atEnd}
              aria-label="Next materials"
              className="flex h-12 w-12 items-center justify-center border border-ivory/25 text-ivory transition-all duration-500 hover:bg-ivory hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-ivory"
            >
              <span aria-hidden>&#8594;</span>
            </button>
          </div>
        </div>
      </div>

      <ul
        ref={track}
        onScroll={measure}
        tabIndex={0}
        aria-label="Material families"
        className="mt-16 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: "var(--shell-x)", scrollPaddingInline: "var(--shell-x)" }}
      >
        {materials.map((m, i) => (
          <li
            key={m.key}
            className="group relative w-[76vw] shrink-0 snap-start sm:w-[46vw] lg:w-[27vw] xl:w-[24rem]"
            data-reveal=""
            style={{ "--reveal-delay": `${i * 60}ms` } as React.CSSProperties}
          >
            <div className="media relative" style={{ aspectRatio: "3 / 4" }}>
              <Image
                src={m.photo.src}
                alt={m.photo.alt}
                fill
                quality={74}
                sizes="(min-width: 1280px) 24rem, (min-width: 1024px) 27vw, (min-width: 640px) 46vw, 76vw"
                className="object-cover"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="eyebrow text-ivory/60">Material</p>
                <h3 className="display d-3 mt-2 text-ivory">{m.name}</h3>
                <p className="mt-2 max-w-[24ch] text-[0.9rem] leading-snug text-ivory/70">
                  {m.line}
                </p>

                <div className="mt-5 overflow-hidden lg:max-h-0 lg:opacity-0 lg:transition-all lg:duration-700 lg:ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:max-h-40 lg:group-hover:opacity-100 lg:group-focus-within:max-h-40 lg:group-focus-within:opacity-100">
                  <div className="border-t border-ivory/20 pt-4">
                    <p className="eyebrow text-ivory/60">Style</p>
                    <p className="mt-1.5 text-[0.85rem] text-ivory/75">{m.style}</p>
                    <p className="eyebrow mt-4 text-ivory/60">Ideal for</p>
                    <p className="mt-1.5 text-[0.85rem] text-ivory/75">
                      {m.idealFor.join(" · ")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="shell mt-8">
        <div className="h-px w-full bg-ivory/15">
          <div
            className="h-px bg-brass transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
        <p className="mt-4 text-[0.7rem] uppercase tracking-[0.18em] text-ivory/60 lg:hidden">
          Swipe to explore
        </p>
      </div>
    </section>
  );
}

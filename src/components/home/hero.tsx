"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { photos } from "@/lib/images";
import { site } from "@/lib/site";
import { Magnetic } from "@/components/experience";

const LINES = ["Spaces begin", "with what you choose", "to surround yourself with."];

/**
 * The opening. A full-bleed frame that recedes into the ivory page as
 * you scroll, the way a magazine cover gives way to the first spread.
 */
export function Hero() {
  const media = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The headline reveals on mount rather than on scroll. It is already
    // in view, and waiting for an observer makes the first frame feel slow.
    const t = window.setTimeout(() => {
      headline.current
        ?.querySelectorAll(".line-mask")
        .forEach((el) => el.classList.add("is-in"));
    }, reduced ? 0 : 700);

    if (reduced) return () => window.clearTimeout(t);

    let frame = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const range = window.innerHeight * 0.72;
      const p = Math.min(1, Math.max(0, window.scrollY / range));
      const eased = p * p * (3 - 2 * p);

      if (media.current) {
        media.current.style.transform = `scale(${1 - eased * 0.13}) translate3d(0, ${eased * -2}%, 0)`;
      }
      if (veil.current) {
        veil.current.style.opacity = String(0.1 + eased * 0.45);
      }
      if (content.current) {
        content.current.style.transform = `translate3d(0, ${eased * -60}px, 0)`;
        content.current.style.opacity = String(Math.max(0, 1 - eased * 1.5));
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="relative h-[178svh]" aria-label="Introduction">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-ivory">
        <div ref={media} className="absolute inset-0 origin-center will-change-transform">
          <Image
            src={photos.heroPrimary.src}
            alt={photos.heroPrimary.alt}
            fill
            priority
            fetchPriority="high"
            quality={72}
            sizes="100vw"
            className="animate-[heroIn_2.6s_cubic-bezier(0.22,1,0.36,1)_both] object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/35 to-ink/25"
          />
          <div ref={veil} aria-hidden className="absolute inset-0 bg-ink" style={{ opacity: 0.1 }} />
        </div>

        <div
          ref={content}
          className="shell relative z-10 flex h-full flex-col justify-end pb-[max(4.5rem,env(safe-area-inset-bottom))] will-change-transform"
        >
          <p className="eyebrow text-ivory/70 opacity-0 animate-[fadeIn_1s_0.35s_both]">
            Ceramic Studio &middot; Davanagere
          </p>

          <h1 ref={headline} className="display d-hero mt-7 text-ivory">
            {LINES.map((line, i) => (
              <span
                key={line}
                className="line-mask"
                style={{ "--line-delay": `${i * 110}ms` } as React.CSSProperties}
              >
                <span>{line}</span>
              </span>
            ))}
          </h1>

          <div className="mt-10 flex flex-col gap-10 opacity-0 animate-[fadeIn_1.1s_1.15s_both] md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-[0.95rem] leading-relaxed text-ivory/75">
              Curated tiles, surfaces and bathroom solutions for spaces designed
              to be lived in beautifully.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Magnetic strength={0.2}>
                <Link
                  href="/collections/"
                  data-cursor-label="EXPLORE"
                  className="group/h inline-flex items-baseline gap-2.5 bg-ivory px-8 py-4 text-[0.72rem] uppercase tracking-[0.2em] text-ink transition-colors duration-500 hover:bg-brass hover:text-ivory"
                >
                  Explore Collections
                  <span
                    aria-hidden
                    className="inline-block transition-transform duration-500 group-hover/h:translate-x-[3px] group-hover/h:-translate-y-[3px]"
                  >
                    &#8599;
                  </span>
                </Link>
              </Magnetic>
              <Link
                href="/visit/"
                className="group/h inline-flex items-baseline gap-2.5 border border-ivory/40 px-8 py-4 text-[0.72rem] uppercase tracking-[0.2em] text-ivory transition-colors duration-500 hover:border-ivory hover:bg-ivory/10"
              >
                Visit Studio
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-500 group-hover/h:translate-x-[3px] group-hover/h:-translate-y-[3px]"
                >
                  &#8599;
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-12 hidden items-center justify-between border-t border-ivory/15 pt-6 md:flex">
            <span className="eyebrow flex items-center gap-3 text-ivory/60">
              <span aria-hidden className="inline-block h-8 w-px animate-[scrollHint_2.4s_ease-in-out_infinite] bg-ivory/40" />
              Scroll
            </span>
            <a
              href={site.google.listing}
              target="_blank"
              rel="noopener noreferrer"
              className="eyebrow text-ivory/60 transition-colors hover:text-ivory"
            >
              {site.google.rating.toFixed(1)} on Google &middot; {site.google.reviewCount} reviews
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

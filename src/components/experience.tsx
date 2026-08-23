"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ *
 * Everything in this file is behaviour, not layout. It is deliberately
 * small: one scroll library, one IntersectionObserver, one pointer
 * listener. No animation runtime.
 * ------------------------------------------------------------------ */

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const hasFinePointer = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Media queries as a React store, so capability checks are read during
 *  render instead of being pushed into state from an effect. */
function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Lenis, loaded only after the page is interactive and only when the
 *  visitor has not asked for reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let lenis: { raf: (t: number) => void; destroy: () => void } | null = null;
    let frame = 0;
    let cancelled = false;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        duration: 1.05,
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.6,
      });
      const raf = (time: number) => {
        lenis?.raf(time);
        frame = requestAnimationFrame(raf);
      };
      frame = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, []);

  return null;
}

/** A single observer for every [data-reveal] and .line-mask on the page,
 *  re-scanned on route change. Cheaper and more predictable than one
 *  hook per component. */
export function RevealObserver() {
  useEffect(() => {
    const SELECTOR = "[data-reveal]:not(.is-in), .line-mask:not(.is-in)";

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      // threshold 0 matters: elements taller than the viewport (a tall
      // portrait Figure, for example) can never reach a fractional
      // threshold once a negative bottom rootMargin shrinks the root,
      // so they would stay clipped and invisible forever.
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );

    const scan = () => {
      document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    };

    /** Safety net. Anything already inside the viewport is revealed
     *  directly, so a missed observer callback can never leave content
     *  permanently hidden. */
    const sweep = () => {
      document.querySelectorAll(SELECTOR).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.classList.add("is-in");
          io.unobserve(el);
        }
      });
    };

    scan();
    const frame = requestAnimationFrame(sweep);
    const timer = window.setTimeout(sweep, 1200);
    window.addEventListener("load", sweep);

    const mo = new MutationObserver(() => {
      scan();
      sweep();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("load", sweep);
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
}

/** Desktop cursor. Elements opt in with data-cursor-label="VIEW". */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const active = fine && !reduced;

  useEffect(() => {
    if (!active) return;

    document.body.dataset.cursor = "on";

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      setSeen((was) => {
        if (!was) {
          x = e.clientX;
          y = e.clientY;
        }
        return true;
      });
      tx = e.clientX;
      ty = e.clientY;
      const el = (e.target as HTMLElement | null)?.closest?.(
        "[data-cursor-label]",
      ) as HTMLElement | null;
      setLabel(el?.dataset.cursorLabel ?? null);
    };

    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      delete document.body.dataset.cursor;
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={dot}
      aria-hidden
      className={[
        "pointer-events-none fixed left-0 top-0 z-[70] hidden transition-opacity duration-300 md:block",
        seen ? "opacity-100" : "opacity-0",
      ].join(" ")}
    >
      <div
        className={[
          "flex items-center justify-center rounded-full border border-ivory/70 bg-ivory/10 backdrop-blur-[2px]",
          "transition-[width,height,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          label ? "h-20 w-20 bg-espresso/85" : "h-2.5 w-2.5 bg-espresso/60",
        ].join(" ")}
      >
        <span
          className={[
            "eyebrow whitespace-nowrap text-ivory transition-opacity duration-300",
            label ? "opacity-100" : "opacity-0",
          ].join(" ")}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

/** Two seconds is a stunt. This is roughly 850ms and it never blocks
 *  the content underneath, which is already painted behind it. */
export function Loader() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [phase, setPhase] = useState<"holding" | "lifting" | "gone">("holding");

  useEffect(() => {
    if (reduced) return;
    const lift = window.setTimeout(() => setPhase("lifting"), 620);
    const done = window.setTimeout(() => setPhase("gone"), 1500);
    return () => {
      window.clearTimeout(lift);
      window.clearTimeout(done);
    };
  }, [reduced]);

  if (reduced || phase === "gone") return null;

  return (
    <div
      aria-hidden
      className={[
        "fixed inset-0 z-[80] flex items-center justify-center bg-ivory",
        "transition-[clip-path,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
        phase === "lifting"
          ? "opacity-0 [clip-path:inset(0_0_100%_0)]"
          : "[clip-path:inset(0_0_0_0)]",
      ].join(" ")}
    >
      <div className="text-center">
        <div className="overflow-hidden">
          <span
            className="display d-2 block animate-[loaderUp_0.9s_cubic-bezier(0.22,1,0.36,1)_both]"
            style={{ letterSpacing: "0.06em" }}
          >
            CERAMIC
          </span>
        </div>
        <div className="overflow-hidden">
          <span
            className="display d-2 block animate-[loaderUp_0.9s_cubic-bezier(0.22,1,0.36,1)_0.09s_both] text-taupe"
            style={{ letterSpacing: "0.06em" }}
          >
            STUDIO
          </span>
        </div>
      </div>
      <style>{`@keyframes loaderUp{from{transform:translate3d(0,110%,0)}to{transform:none}}`}</style>
    </div>
  );
}

/** Wraps a single child and pulls it gently toward the pointer.
 *  Desktop only, and inert under reduced motion. */
export function Magnetic({
  children,
  strength = 0.28,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasFinePointer() || prefersReducedMotion()) return;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
    };
    const reset = () => {
      el.style.transform = "translate3d(0,0,0)";
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", reset);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
    };
  }, [strength]);

  return (
    <span
      ref={ref}
      className={className}
      style={{ display: "inline-block", transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1)" }}
    >
      {children}
    </span>
  );
}

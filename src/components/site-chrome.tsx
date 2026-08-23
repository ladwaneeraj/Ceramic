"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageCircle, Phone, MapPin } from "lucide-react";
import { nav, site, PHONE_DISPLAY } from "@/lib/site";
import { Magnetic } from "./experience";

/* ------------------------------------------------------------------ *
 * Header
 * ------------------------------------------------------------------ */

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  // The menu remembers which route it was opened on, so a navigation
  // closes it without an effect chasing the pathname.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openedOn === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 64);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const light = !scrolled && !open;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-espresso focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>

      <header
        className={[
          "fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled && !open
            ? "border-b border-ink/10 bg-ivory/80 backdrop-blur-xl"
            : "border-b border-transparent",
        ].join(" ")}
      >
        <div className="shell flex h-[4.5rem] items-center justify-between md:h-[5.25rem]">
          <Link
            href="/"
            aria-label="Ceramic Studio, home"
            className={[
              "eyebrow transition-colors duration-500",
              light ? "text-ivory" : "text-ink",
            ].join(" ")}
            style={{ letterSpacing: "0.28em" }}
          >
            Ceramic Studio
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-10 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "link-quiet text-[0.75rem] uppercase tracking-[0.18em] transition-colors duration-500",
                  light ? "text-ivory/85 hover:text-ivory" : "text-ink/70 hover:text-ink",
                  pathname.startsWith(item.href) ? "opacity-100" : "",
                ].join(" ")}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:block">
            <Magnetic strength={0.22}>
              <Link
                href="/contact/"
                data-cursor-label="OPEN"
                className={[
                  "group/t inline-flex items-baseline gap-2 border px-6 py-3 text-[0.7rem] uppercase tracking-[0.2em] transition-colors duration-500",
                  light
                    ? "border-ivory/40 text-ivory hover:bg-ivory hover:text-ink"
                    : "border-ink/25 text-ink hover:bg-ink hover:text-ivory",
                ].join(" ")}
              >
                Let&rsquo;s Talk
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-500 group-hover/t:translate-x-[3px] group-hover/t:-translate-y-[3px]"
                >
                  &#8599;
                </span>
              </Link>
            </Magnetic>
          </div>

          <button
            type="button"
            onClick={() => setOpenedOn(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className={[
              "relative z-[60] flex h-10 w-10 items-center justify-center lg:hidden",
              open || scrolled ? "text-ink" : "text-ivory",
            ].join(" ")}
          >
            <span aria-hidden className="flex w-6 flex-col items-end gap-[6px]">
              <span
                className={[
                  "h-px w-6 bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  open ? "translate-y-[3.5px] rotate-45" : "",
                ].join(" ")}
              />
              <span
                className={[
                  "h-px bg-current transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  open ? "w-6 -translate-y-[3.5px] -rotate-45" : "w-4",
                ].join(" ")}
              />
            </span>
          </button>
        </div>
      </header>

      {/* Fullscreen mobile navigation */}
      <div
        id="mobile-nav"
        aria-hidden={!open}
        className={[
          "fixed inset-0 z-[55] bg-ivory lg:hidden",
          "transition-[clip-path,opacity] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          open
            ? "pointer-events-auto opacity-100 [clip-path:inset(0_0_0_0)]"
            : "pointer-events-none opacity-0 [clip-path:inset(0_0_100%_0)]",
        ].join(" ")}
      >
        <div className="shell flex h-full flex-col justify-between pb-12 pt-32">
          <nav aria-label="Mobile">
            <ul>
              {nav.map((item, i) => (
                <li key={item.href} className="overflow-hidden border-b border-ink/10">
                  <Link
                    href={item.href}
                    onClick={() => setOpenedOn(null)}
                    className="display d-2 block py-5 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transform: open ? "none" : "translate3d(0,110%,0)",
                      transitionDelay: open ? `${140 + i * 70}ms` : "0ms",
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div
            className="space-y-6 transition-opacity duration-700"
            style={{ opacity: open ? 1 : 0, transitionDelay: open ? "460ms" : "0ms" }}
          >
            <a href={`tel:${site.phone.e164}`} className="display d-3 block">
              {PHONE_DISPLAY}
            </a>
            <p className="text-sm text-ink/65">
              {site.address.locality}
              <br />
              {site.address.city}, {site.address.state} {site.address.postalCode}
            </p>
            <Link
              href="/contact/"
              onClick={() => setOpenedOn(null)}
              className="inline-flex items-baseline gap-2 bg-espresso px-7 py-4 text-[0.7rem] uppercase tracking-[0.2em] text-ivory"
            >
              Start a Conversation <span aria-hidden>&#8599;</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ *
 * Sticky mobile contact bar
 * ------------------------------------------------------------------ */

export function MobileBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const items = [
    { href: site.whatsapp, label: "WhatsApp", Icon: MessageCircle, external: true },
    { href: `tel:${site.phone.e164}`, label: "Call", Icon: Phone, external: false },
    { href: site.google.directions, label: "Directions", Icon: MapPin, external: true },
  ];

  return (
    <div
      className={[
        "fixed inset-x-0 bottom-0 z-40 lg:hidden",
        "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        show ? "translate-y-0" : "translate-y-full",
      ].join(" ")}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-3 mb-3 grid grid-cols-3 overflow-hidden border border-ink/10 bg-ivory/85 backdrop-blur-xl">
        {items.map(({ href, label, Icon, external }, i) => (
          <a
            key={label}
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={[
              "flex items-center justify-center gap-2 py-3.5 text-[0.65rem] uppercase tracking-[0.18em] text-ink/80 active:bg-bone",
              i > 0 ? "border-l border-ink/10" : "",
            ].join(" ")}
          >
            <Icon size={15} strokeWidth={1.4} aria-hidden />
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}

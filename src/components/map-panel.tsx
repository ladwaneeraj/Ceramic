"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { site, fullAddressLine } from "@/lib/site";

/**
 * The Google embed is third-party JavaScript and it is heavy. It loads
 * only when someone asks for it, so the rest of the page is not taxed
 * for a map most visitors will open in their own app anyway.
 */
export function MapPanel({ className = "" }: { className?: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden border border-ink/12 bg-bone ${className}`}
      style={{ aspectRatio: "16 / 11" }}
    >
      {loaded ? (
        <iframe
          src={site.google.embed}
          title={`Map showing Ceramic Studio at ${fullAddressLine}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-start justify-between p-7 md:p-9">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.5]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(20,17,14,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,17,14,0.06) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          <div className="relative">
            <span className="eyebrow text-taupe">Location</span>
            <p className="display d-3 mt-3 max-w-[18ch]">
              Ellamma Nagar, Davanagere
            </p>
            <p className="mt-3 flex items-center gap-2 text-[0.8rem] text-ink/65">
              <MapPin size={14} strokeWidth={1.4} aria-hidden />
              Plus code {site.plusCode}
            </p>
          </div>

          <div className="relative flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="group/m inline-flex items-baseline gap-2 border border-ink/20 px-6 py-3 text-[0.7rem] uppercase tracking-[0.18em] text-ink transition-colors duration-500 hover:bg-ink hover:text-ivory"
            >
              Load the map
            </button>
            <a
              href={site.google.directions}
              target="_blank"
              rel="noopener noreferrer"
              className="link-quiet text-[0.7rem] uppercase tracking-[0.18em] text-ink/60"
            >
              Open in Google Maps &#8599;
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

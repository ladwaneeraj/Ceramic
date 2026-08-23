"use client";

import { useMemo, useState } from "react";
import { WHATSAPP_NUMBER, collections } from "@/lib/site";

const spaces = ["Home", "Apartment", "Commercial space", "Renovation", "Not sure yet"];

/**
 * There is no backend, and adding one for a showroom enquiry would be
 * the wrong shape. The form composes a WhatsApp message instead, which
 * is where this conversation was going to happen anyway.
 */
export function EnquiryForm() {
  const [name, setName] = useState("");
  const [space, setSpace] = useState(spaces[0]);
  const [area, setArea] = useState<string[]>([]);
  const [detail, setDetail] = useState("");

  const toggleArea = (label: string) =>
    setArea((prev) =>
      prev.includes(label) ? prev.filter((a) => a !== label) : [...prev, label],
    );

  const href = useMemo(() => {
    const lines = [
      "Hello Ceramic Studio.",
      name.trim() ? `My name is ${name.trim()}.` : null,
      `I am looking at surfaces for a ${space.toLowerCase()}.`,
      area.length ? `Areas: ${area.join(", ")}.` : null,
      detail.trim() ? detail.trim() : null,
      "Could you tell me what would be worth coming in to see?",
    ].filter(Boolean);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [name, space, area, detail]);

  const field =
    "w-full border-b border-ink/20 bg-transparent py-3 text-[0.95rem] text-ink placeholder:text-ink/55 focus:border-ink focus:outline-none";

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="space-y-10"
      aria-describedby="enquiry-note"
    >
      <div>
        <h2 className="display d-2">Start a conversation.</h2>
        <p id="enquiry-note" className="mt-4 max-w-md text-[0.9rem] leading-relaxed text-ink/65">
          Fill in as much or as little as you like. This opens WhatsApp with your
          message ready to send, so nothing is stored on this website.
        </p>
      </div>

      <div>
        <label htmlFor="name" className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">
          Your name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          autoComplete="name"
          onChange={(e) => setName(e.target.value)}
          placeholder="Optional"
          className={`${field} mt-2`}
        />
      </div>

      <fieldset>
        <legend className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">
          What are you working on
        </legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {spaces.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpace(s)}
              aria-pressed={space === s}
              className={[
                "border px-4 py-2.5 text-[0.75rem] transition-colors duration-300",
                space === s
                  ? "border-ink bg-ink text-ivory"
                  : "border-ink/20 text-ink/65 hover:border-ink/45",
              ].join(" ")}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">
          Which areas
        </legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {collections.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => toggleArea(c.label)}
              aria-pressed={area.includes(c.label)}
              className={[
                "border px-4 py-2.5 text-[0.75rem] transition-colors duration-300",
                area.includes(c.label)
                  ? "border-ink bg-ink text-ivory"
                  : "border-ink/20 text-ink/65 hover:border-ink/45",
              ].join(" ")}
            >
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="detail" className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">
          Anything else
        </label>
        <textarea
          id="detail"
          rows={4}
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="Room size, the light it gets, a look you have seen"
          className={`${field} mt-2 resize-none`}
        />
      </div>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor-label="OPEN"
        className="group/s inline-flex items-baseline gap-2.5 bg-espresso px-8 py-4 text-[0.72rem] uppercase tracking-[0.2em] text-ivory transition-colors duration-500 hover:bg-ink"
      >
        Send on WhatsApp
        <span
          aria-hidden
          className="inline-block transition-transform duration-500 group-hover/s:translate-x-[3px] group-hover/s:-translate-y-[3px]"
        >
          &#8599;
        </span>
      </a>
    </form>
  );
}

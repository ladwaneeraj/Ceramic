import Image from "next/image";
import { MessageCircle, Phone, MapPin } from "lucide-react";
import { photos } from "@/lib/images";
import { site, PHONE_DISPLAY } from "@/lib/site";
import { Eyebrow } from "@/components/ui";

const actions = [
  { href: `tel:${site.phone.e164}`, label: "Call Now", note: PHONE_DISPLAY, Icon: Phone, external: false },
  { href: site.whatsapp, label: "WhatsApp Us", note: "Opens a chat", Icon: MessageCircle, external: true },
  { href: site.google.directions, label: "Get Directions", note: "Ellamma Nagar", Icon: MapPin, external: true },
];

export function ContactCta() {
  return (
    <section className="relative overflow-hidden bg-ink text-ivory" aria-labelledby="contact-title">
      <Image
        src={photos.heroStair.src}
        alt=""
        aria-hidden
        fill
        quality={55}
        sizes="100vw"
        className="pointer-events-none object-cover opacity-25"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/80 to-ink" />

      <div className="shell relative py-28 md:py-40">
        <div className="max-w-3xl">
          <div data-reveal="">
            <Eyebrow className="text-ivory/60">Contact</Eyebrow>
          </div>
          <h2
            id="contact-title"
            className="display d-1 mt-7"
            data-reveal=""
            style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
          >
            Let&rsquo;s find the right surface for your space.
          </h2>
          <p
            className="mt-7 max-w-xl text-[0.95rem] leading-relaxed text-ivory/60"
            data-reveal=""
            style={{ "--reveal-delay": "150ms" } as React.CSSProperties}
          >
            Bring a plan, a photograph, or a rough idea of the room. We will work
            back from the space to the material.
          </p>
        </div>

        <div className="mt-16 grid gap-px border border-ivory/15 bg-ivory/15 md:grid-cols-3">
          {actions.map(({ href, label, note, Icon, external }, i) => (
            <a
              key={label}
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              data-cursor-label="OPEN"
              className="group/a flex items-center justify-between gap-6 bg-ink p-8 transition-colors duration-500 hover:bg-charcoal md:p-10"
              data-reveal=""
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
            >
              <span>
                <span className="flex items-center gap-3 text-[0.78rem] uppercase tracking-[0.18em]">
                  <Icon size={15} strokeWidth={1.4} aria-hidden />
                  {label}
                </span>
                <span className="mt-2 block text-[0.85rem] text-ivory/60">{note}</span>
              </span>
              <span
                aria-hidden
                className="text-lg text-ivory/30 transition-all duration-500 group-hover/a:translate-x-1 group-hover/a:-translate-y-1 group-hover/a:text-ivory"
              >
                &#8599;
              </span>
            </a>
          ))}
        </div>

        <address className="mt-14 not-italic" data-reveal="">
          <p className="display d-3">Ceramic Studio</p>
          <p className="mt-3 max-w-sm text-[0.9rem] leading-relaxed text-ivory/60">
            {site.address.line1}
            <br />
            {site.address.line2}
            <br />
            {site.address.locality}
            <br />
            {site.address.city}, {site.address.state} {site.address.postalCode}
          </p>
        </address>
      </div>
    </section>
  );
}

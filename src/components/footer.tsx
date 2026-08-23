import Link from "next/link";
import { site, hours, PHONE_DISPLAY } from "@/lib/site";
import { ArrowLink } from "./ui";

const pages = [
  { href: "/", label: "Home" },
  { href: "/collections/", label: "Collections" },
  { href: "/inspiration/", label: "Inspiration" },
  { href: "/about/", label: "About" },
  { href: "/visit/", label: "Visit Studio" },
  { href: "/contact/", label: "Contact" },
];

export function Footer() {
  const weekdays = hours.filter((h) => h.day !== "Sunday" && h.day !== "Friday");
  const sameOpen = weekdays.every((h) => h.label === weekdays[0].label);

  return (
    <footer className="bg-charcoal text-ivory">
      <div className="shell py-20 md:py-28">
        <div className="grid gap-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div data-reveal="">
            <p className="display d-3 leading-none">Ceramic Studio</p>
            <p className="eyebrow mt-4 text-ivory/60">
              {site.city} &middot; {site.state}
            </p>
            <p className="mt-8 max-w-xs text-sm leading-relaxed text-ivory/60">
              Tiles, surfaces and bathroom fittings, chosen for the room they are
              going into.
            </p>
          </div>

          <nav aria-label="Footer" data-reveal="" style={{ "--reveal-delay": "60ms" } as React.CSSProperties}>
            <p className="eyebrow text-ivory/60">Pages</p>
            <ul className="mt-6 space-y-3">
              {pages.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    className="link-quiet text-sm text-ivory/75 transition-colors hover:text-ivory"
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div data-reveal="" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            <p className="eyebrow text-ivory/60">Studio</p>
            <address className="mt-6 text-sm not-italic leading-relaxed text-ivory/70">
              {site.address.line1}
              <br />
              {site.address.line2}
              <br />
              {site.address.locality}
              <br />
              {site.address.city}, {site.address.state} {site.address.postalCode}
            </address>
            <p className="mt-5 text-sm text-ivory/60">
              {sameOpen ? `Mon to Sat, ${weekdays[0].label}` : "See opening hours"}
              <br />
              Sunday closed
            </p>
          </div>

          <div data-reveal="" style={{ "--reveal-delay": "180ms" } as React.CSSProperties}>
            <p className="eyebrow text-ivory/60">Connect</p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/75">
              <li>
                <a href={`tel:${site.phone.e164}`} className="link-quiet hover:text-ivory">
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={site.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet hover:text-ivory"
                >
                  WhatsApp
                </a>
              </li>
              {site.social.instagram ? (
                <li>
                  <a
                    href={site.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-quiet hover:text-ivory"
                  >
                    Instagram
                  </a>
                </li>
              ) : null}
              {site.social.facebook ? (
                <li>
                  <a
                    href={site.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-quiet hover:text-ivory"
                  >
                    Facebook
                  </a>
                </li>
              ) : null}
              <li>
                <a
                  href={site.google.listing}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet hover:text-ivory"
                >
                  Google
                </a>
              </li>
            </ul>
            <div className="mt-8">
              <ArrowLink href={site.google.directions} external tone="ivory">
                Get Directions
              </ArrowLink>
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-ivory/10 pt-8 text-[0.7rem] leading-relaxed text-ivory/60 md:flex-row md:items-start md:justify-between">
          <p>
            &copy; {new Date().getFullYear()} Ceramic Studio, {site.city}.
          </p>
          <p className="max-w-md md:text-right">
            Interior and material photography licensed from Pexels. The images on
            this site are design reference for the surfaces we work with, not
            photographs of the showroom.
          </p>
        </div>
      </div>
    </footer>
  );
}

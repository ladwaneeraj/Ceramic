import { photos } from "@/lib/images";
import { hours, site, fullAddressLine, PHONE_DISPLAY } from "@/lib/site";
import { Button, Eyebrow, Figure } from "@/components/ui";
import { MapPanel } from "@/components/map-panel";

export function Showroom() {
  return (
    <section className="bg-ivory py-24 md:py-36" aria-labelledby="showroom-title">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-16">
          <div className="lg:col-span-6">
            <Figure
              photo={photos.slabs}
              ratio="4 / 3"
              sizes="(min-width: 1024px) 48vw, 92vw"
              reveal="clip"
              cursorLabel="VIEW"
            />
            <div className="mt-6 hidden lg:block">
              <MapPanel />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div data-reveal="">
              <Eyebrow>Visit the studio</Eyebrow>
            </div>
            <h2
              id="showroom-title"
              className="display d-1 mt-7"
              data-reveal=""
              style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            >
              Come see it differently.
            </h2>
            <p
              className="lede mt-7 max-w-xl"
              data-reveal=""
              style={{ "--reveal-delay": "150ms" } as React.CSSProperties}
            >
              Screens can show you a tile. Seeing it in person lets you understand
              the texture, scale, light and character.
            </p>

            <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2" data-reveal="">
              <div>
                <dt className="eyebrow text-taupe">Address</dt>
                <dd className="mt-3 text-[0.95rem] leading-relaxed text-ink/70">
                  {site.address.line1}
                  <br />
                  {site.address.line2}
                  <br />
                  {site.address.locality}
                  <br />
                  {site.address.city}, {site.address.state} {site.address.postalCode}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-taupe">Opening hours</dt>
                <dd className="mt-3">
                  <ul className="space-y-1.5 text-[0.9rem] text-ink/70">
                    {hours.map((h) => (
                      <li key={h.day} className="flex justify-between gap-4 border-b border-ink/[0.07] pb-1.5">
                        <span className={h.label === "Closed" ? "text-ink/60" : ""}>{h.day}</span>
                        <span className={h.label === "Closed" ? "text-ink/60" : ""}>{h.label}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-taupe">Telephone</dt>
                <dd className="mt-3">
                  <a
                    href={`tel:${site.phone.e164}`}
                    className="link-quiet text-[0.95rem] text-ink/70"
                  >
                    {PHONE_DISPLAY}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-taupe">On Google</dt>
                <dd className="mt-3 text-[0.95rem] text-ink/70">
                  {site.google.rating.toFixed(1)} from {site.google.reviewCount} reviews
                </dd>
              </div>
            </dl>

            <div className="mt-12 flex flex-wrap gap-3" data-reveal="">
              <Button href={site.google.directions} external>
                Get Directions
              </Button>
              <Button href={`tel:${site.phone.e164}`} variant="ghost">
                Call the Studio
              </Button>
            </div>

            <p className="sr-only">{fullAddressLine}</p>

            <div className="mt-10 lg:hidden">
              <MapPanel />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

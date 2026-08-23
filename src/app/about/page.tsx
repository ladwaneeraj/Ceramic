import type { Metadata } from "next";
import { photos, allPhotos } from "@/lib/images";
import { pillars, site, PHONE_DISPLAY } from "@/lib/site";
import { Breadcrumbs, Button, Eyebrow, Figure, JsonLd, PageHero } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "About",
  description:
    "Ceramic Studio is a tiles, ceramics, bathroom fittings and home surfaces showroom in Ellamma Nagar, Davanagere. How we work and what to expect from a visit.",
  alternates: { canonical: "/about/" },
};

const credits = Array.from(
  new Set(allPhotos.map((p) => p.credit)),
).sort((a, b) => a.localeCompare(b));

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about/" },
        ])}
      />
      <PageHero
        eyebrow="About"
        title="A studio for the surfaces of a home."
        lede="Tiles, ceramics, bathroom fittings and home surfaces, in Ellamma Nagar, Davanagere."
        photo={photos.heroStair}
      />

      <Breadcrumbs
        trail={[
          { name: "Home", path: "/" },
          { name: "About", path: "/about/" },
        ]}
      />

      <section className="shell py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-16">
          <div className="lg:col-span-7">
            <div className="prose-body max-w-xl" data-reveal="">
              <p>
                Ceramic Studio is a showroom on the Davanagere to Harihar road,
                opposite Sai International Hotel. We sell tiles, ceramics, bathroom
                fittings and home surfaces, and we spend most of our working day
                helping people decide between them.
              </p>
              <p>
                Choosing a surface is harder than it looks. A tile that is right in
                a showroom under bright downlights can be wrong in a north-facing
                room. A finish that photographs beautifully can be a daily
                frustration to keep clean. Format changes how large a room reads.
                Joint width changes how considered it looks. None of that is
                visible in a catalogue.
              </p>
              <p>
                So the studio is set up for looking properly. Full pieces rather
                than corner samples, laid out so you can see how they behave
                together. Bathroom surfaces next to the fittings that would sit
                against them. Enough space to stand back.
              </p>
              <p>
                We do not publish a product catalogue on this website. The range
                changes, and putting a fixed list online would only tell you what
                we had on the day it was written. Tell us about the room instead,
                and we will tell you what is worth looking at.
              </p>
            </div>

            <ol className="mt-16 divide-y divide-ink/10 border-y border-ink/10">
              {pillars.map((p) => (
                <li key={p.n} className="grid gap-3 py-8 sm:grid-cols-[4rem_1fr] sm:gap-8" data-reveal="">
                  <span className="display text-[1.75rem] leading-none text-taupe">{p.n}</span>
                  <div>
                    <h2 className="display d-3">{p.title}</h2>
                    <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-ink/60">
                      {p.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <Figure
              photo={photos.samples}
              ratio="4 / 5"
              sizes="(min-width: 1024px) 30vw, 92vw"
              reveal="clip"
            />
            <div className="mt-10 border-t border-ink/10 pt-8" data-reveal="">
              <Eyebrow>The studio</Eyebrow>
              <address className="mt-6 text-[0.92rem] not-italic leading-relaxed text-ink/65">
                {site.address.line1}
                <br />
                {site.address.line2}
                <br />
                {site.address.locality}
                <br />
                {site.address.city}, {site.address.state} {site.address.postalCode}
              </address>
              <p className="mt-5 text-[0.92rem] text-ink/65">
                <a href={`tel:${site.phone.e164}`} className="link-quiet">
                  {PHONE_DISPLAY}
                </a>
              </p>
              <p className="mt-5 text-[0.92rem] text-ink/65">
                {site.google.rating.toFixed(1)} from {site.google.reviewCount} Google reviews
              </p>
              <div className="mt-8">
                <Button href="/visit/" variant="ghost">
                  Plan a Visit
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-bone py-16">
        <div className="shell">
          <Eyebrow>Photography</Eyebrow>
          <p className="mt-6 max-w-2xl text-[0.85rem] leading-relaxed text-ink/65">
            Every interior and material photograph on this site is licensed
            reference imagery from Pexels. It is here to convey the character of
            the surfaces we work with. None of it was taken at Ceramic Studio.
            With thanks to {credits.join(", ")}.
          </p>
        </div>
      </section>
    </>
  );
}

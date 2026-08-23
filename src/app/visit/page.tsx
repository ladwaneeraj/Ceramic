import type { Metadata } from "next";
import { photos } from "@/lib/images";
import { hours, site, PHONE_DISPLAY } from "@/lib/site";
import { Breadcrumbs, Button, Eyebrow, Figure, JsonLd, PageHero } from "@/components/ui";
import { MapPanel } from "@/components/map-panel";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Visit the Studio",
  description:
    "Ceramic Studio, 163/1 Ekaa Towers, near State Highway 76, opposite Sai International Hotel, Ellamma Nagar, Davanagere 577006. Opening hours, directions and phone.",
  alternates: { canonical: "/visit/" },
};

const bring = [
  "A floor plan or rough dimensions, even hand drawn",
  "Photographs of the room in daylight",
  "Anything the surface has to sit next to, such as a cabinet sample or a paint chip",
  "A sense of the budget range, so we do not waste your time in the wrong part of the floor",
];

export default function VisitPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Visit Studio", path: "/visit/" },
        ])}
      />
      <PageHero
        eyebrow="Visit the studio"
        title="Come see it differently."
        lede="Screens can show you a tile. Seeing it in person lets you understand the texture, scale, light and character."
        photo={photos.slabs}
      />

      <Breadcrumbs
        trail={[
          { name: "Home", path: "/" },
          { name: "Visit Studio", path: "/visit/" },
        ]}
      />

      <section className="shell py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-16">
          <div className="lg:col-span-5">
            <div data-reveal="">
              <Eyebrow>Where we are</Eyebrow>
            </div>
            <address className="display d-3 mt-7 not-italic" data-reveal="">
              {site.address.line1}
              <br />
              {site.address.line2}
              <br />
              {site.address.locality}
              <br />
              {site.address.city}, {site.address.state} {site.address.postalCode}
            </address>
            <p className="mt-6 text-[0.85rem] text-ink/60" data-reveal="">
              Plus code {site.plusCode}
            </p>

            <div className="mt-10 flex flex-wrap gap-3" data-reveal="">
              <Button href={site.google.directions} external>
                Get Directions
              </Button>
              <Button href={`tel:${site.phone.e164}`} variant="ghost">
                Call the Studio
              </Button>
            </div>

            <div className="mt-14" data-reveal="">
              <Eyebrow>Opening hours</Eyebrow>
              <ul className="mt-7 divide-y divide-ink/10 border-y border-ink/10">
                {hours.map((h) => (
                  <li
                    key={h.day}
                    className="flex items-baseline justify-between gap-6 py-3.5 text-[0.92rem]"
                  >
                    <span className={h.label === "Closed" ? "text-ink/60" : "text-ink/75"}>
                      {h.day}
                    </span>
                    <span className={h.label === "Closed" ? "text-ink/60" : "text-ink/60"}>
                      {h.label}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[0.8rem] text-ink/60">
                Hours as published on our Google listing. Call ahead on{" "}
                <a href={`tel:${site.phone.e164}`} className="link-quiet">
                  {PHONE_DISPLAY}
                </a>{" "}
                if you are making a long trip.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <MapPanel />

            <div className="mt-12" data-reveal="">
              <Eyebrow>Worth bringing</Eyebrow>
              <ul className="mt-7 space-y-5">
                {bring.map((item) => (
                  <li key={item} className="flex gap-4 text-[0.95rem] leading-relaxed text-ink/65">
                    <span aria-hidden className="mt-3 h-px w-5 shrink-0 bg-taupe" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-12">
              <Figure
                photo={photos.samples}
                ratio="16 / 10"
                sizes="(min-width: 1024px) 48vw, 92vw"
                reveal="clip"
              />
              <p className="mt-4 text-[0.7rem] text-ink/60">
                Reference photography. Photo by {photos.samples.credit} on Pexels.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

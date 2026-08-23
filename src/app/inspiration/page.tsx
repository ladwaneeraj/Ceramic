import type { Metadata } from "next";
import { rooms } from "@/lib/site";
import { photos } from "@/lib/images";
import { Breadcrumbs, Button, Eyebrow, Figure, JsonLd, PageHero } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Inspiration",
  description:
    "Room by room reference for tiles and surfaces. Living rooms, bathrooms, kitchens, bedrooms, outdoor and commercial spaces, from Ceramic Studio in Davanagere.",
  alternates: { canonical: "/inspiration/" },
};

export default function InspirationPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Inspiration", path: "/inspiration/" },
        ])}
      />
      <PageHero
        eyebrow="Inspiration"
        title="See it in a space."
        lede="Six kinds of room, and the questions each one asks of a surface. Use it to work out what you are drawn to before you come in."
        photo={photos.collectionLiving}
      />

      <Breadcrumbs
        trail={[
          { name: "Home", path: "/" },
          { name: "Inspiration", path: "/inspiration/" },
        ]}
      />

      <div className="shell pb-24 pt-16 md:pb-32">
        {rooms.map((room, index) => (
          <section
            key={room.key}
            id={room.key}
            className="border-t border-ink/10 py-16 first:border-t-0 first:pt-0 md:py-24"
            aria-labelledby={`room-${room.key}`}
          >
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-16">
              <div className="lg:col-span-3">
                <div data-reveal="">
                  <Eyebrow>{`0${index + 1}`}</Eyebrow>
                </div>
                <h2 id={`room-${room.key}`} className="display d-2 mt-5" data-reveal="">
                  {room.name}
                </h2>
                <p className="mt-5 max-w-sm text-[0.92rem] leading-relaxed text-ink/65" data-reveal="">
                  {room.note}
                </p>
              </div>

              <div className="lg:col-span-9">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Figure
                    photo={room.photos[0]}
                    ratio="4 / 3"
                    sizes="(min-width: 1024px) 45vw, 92vw"
                    reveal="clip"
                    cursorLabel="VIEW"
                    className="sm:col-span-2"
                    priority={index === 0}
                  />
                  {room.photos.slice(1, 3).map((p) => (
                    <Figure
                      key={p.src}
                      photo={p}
                      ratio="1 / 1"
                      sizes="(min-width: 1024px) 22vw, 45vw"
                      reveal="clip"
                      cursorLabel="VIEW"
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>
        ))}

        <div className="border-t border-ink/10 pt-14">
          <p className="text-[0.75rem] leading-relaxed text-ink/60">
            All photography on this page is licensed reference imagery from Pexels.
            It shows the character of the materials we work with. None of it was
            photographed at Ceramic Studio, and none of it depicts a specific
            product we hold.
          </p>
          <div className="mt-8">
            <Button href={site.whatsapp} external>
              Enquire About a Look
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

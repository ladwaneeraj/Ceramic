import type { Metadata } from "next";
import Link from "next/link";
import { collections } from "@/lib/site";
import { photos } from "@/lib/images";
import { Breadcrumbs, Figure, JsonLd, PageHero, ArrowLink } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Floor tiles, wall surfaces, bathroom finishes, natural stone looks, living room and kitchen surfaces at Ceramic Studio, Davanagere.",
  alternates: { canonical: "/collections/" },
};

export default function CollectionsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Collections", path: "/collections/" },
        ])}
      />
      <PageHero
        eyebrow="Collections"
        title="Six ways into a room."
        lede="Grouped by where the surface goes, because that is how a space is actually decided. Every collection is an inspiration and enquiry starting point, not a fixed product list."
        photo={photos.heroHall}
      />

      <Breadcrumbs
        trail={[
          { name: "Home", path: "/" },
          { name: "Collections", path: "/collections/" },
        ]}
      />

      <section className="shell py-20 md:py-28">
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {collections.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}/`}
                className="group grid items-center gap-8 py-10 md:grid-cols-12 md:py-14"
                data-cursor-label="EXPLORE"
              >
                <div className="md:col-span-1">
                  <span className="eyebrow text-taupe">{`0${i + 1}`}</span>
                </div>
                <div className="md:col-span-5">
                  <h2 className="display d-2 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2">
                    {c.label}
                  </h2>
                  <p className="mt-3 max-w-md text-[0.95rem] text-ink/65">{c.intro}</p>
                </div>
                <div className="md:col-span-5 md:col-start-8">
                  <Figure
                    photo={c.photo}
                    ratio="16 / 10"
                    sizes="(min-width: 768px) 38vw, 92vw"
                    reveal="clip"
                    priority={i === 0}
                  />
                </div>
                <div className="hidden justify-end md:col-span-1 md:flex">
                  <span
                    aria-hidden
                    className="text-lg text-ink/25 transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ink"
                  >
                    &#8599;
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-16">
          <ArrowLink href="/contact/">Start a conversation</ArrowLink>
        </div>
      </section>
    </>
  );
}

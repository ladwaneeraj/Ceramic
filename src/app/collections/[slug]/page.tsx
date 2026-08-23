import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { collections, site } from "@/lib/site";
import { Breadcrumbs, Button, Eyebrow, Figure, JsonLd, PageHero } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/schema";

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = collections.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: c.title,
    description: `${c.intro} Available to view at Ceramic Studio, Davanagere.`,
    alternates: { canonical: `/collections/${c.slug}/` },
    openGraph: { title: `${c.title} | Ceramic Studio`, description: c.intro },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();

  const others = collections.filter((c) => c.slug !== slug).slice(0, 3);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Collections", path: "/collections/" },
          { name: collection.label, path: `/collections/${collection.slug}/` },
        ])}
      />
      <PageHero
        eyebrow={`Collection ${collection.label}`}
        title={collection.title}
        lede={collection.tagline}
        photo={collection.photo}
      />

      <Breadcrumbs
        trail={[
          { name: "Home", path: "/" },
          { name: "Collections", path: "/collections/" },
          { name: collection.label, path: `/collections/${collection.slug}/` },
        ]}
      />

      <section className="shell py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-16">
          <div className="lg:col-span-7">
            <p className="lede" data-reveal="">
              {collection.intro}
            </p>
            <div className="prose-body mt-10" data-reveal="">
              {collection.body.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9" data-reveal="">
            <Eyebrow>What to weigh up</Eyebrow>
            <ul className="mt-7 space-y-4 border-t border-ink/10 pt-7">
              {collection.considerations.map((c) => (
                <li key={c} className="flex gap-4 text-[0.92rem] leading-relaxed text-ink/65">
                  <span aria-hidden className="mt-2.5 h-px w-4 shrink-0 bg-taupe" />
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-10 border-t border-ink/10 pt-8">
              <p className="text-[0.9rem] leading-relaxed text-ink/65">
                We do not publish stock, sizes or prices online. The range moves,
                and the right answer depends on your room. Ask us about this look
                and we will tell you what is on the floor this week.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button href={site.whatsapp} external>
                  Enquire About This Look
                </Button>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-3">
          {collection.gallery.map((photo) => (
            <Figure
              key={photo.src}
              photo={photo}
              ratio="4 / 5"
              sizes="(min-width: 768px) 31vw, 92vw"
              reveal="clip"
              cursorLabel="VIEW"
              className=""
              quality={74}
              priority={false}
            />
          ))}
        </div>
        <p className="mt-5 text-[0.7rem] text-ink/60">
          Reference photography from Pexels, shown to convey character. Not
          photographs of stock held at the studio.
        </p>
      </section>

      <section className="bg-bone py-20 md:py-28">
        <div className="shell">
          <Eyebrow>Keep looking</Eyebrow>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {others.map((c) => (
              <Link key={c.slug} href={`/collections/${c.slug}/`} className="group block" data-cursor-label="EXPLORE">
                <Figure
                  photo={c.photo}
                  ratio="4 / 3"
                  sizes="(min-width: 768px) 31vw, 92vw"
                  reveal="clip"
                />
                <h3 className="display d-3 mt-5 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
                  {c.label}
                </h3>
                <p className="mt-2 text-[0.9rem] text-ink/65">{c.tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

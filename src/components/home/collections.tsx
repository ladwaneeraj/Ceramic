import Link from "next/link";
import { collections } from "@/lib/site";
import { Figure, SectionHead, ArrowLink } from "@/components/ui";

/** Deliberately uneven. A four-across grid is what a catalogue does. */
const layout = [
  { span: "lg:col-span-7", ratio: "5 / 4", offset: "" },
  { span: "lg:col-span-5", ratio: "4 / 5", offset: "lg:mt-28" },
  { span: "lg:col-span-5", ratio: "4 / 5", offset: "" },
  { span: "lg:col-span-7", ratio: "5 / 4", offset: "lg:mt-20" },
  { span: "lg:col-span-7", ratio: "5 / 4", offset: "" },
  { span: "lg:col-span-5", ratio: "4 / 5", offset: "lg:mt-28" },
];

export function Collections() {
  return (
    <section className="bg-bone py-24 md:py-36" aria-labelledby="collections-title">
      <div className="shell">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHead
            eyebrow="Collections"
            title={<span id="collections-title">Start with the material. Build everything around it.</span>}
          />
          <div className="shrink-0 pb-2" data-reveal="">
            <ArrowLink href="/collections/">All collections</ArrowLink>
          </div>
        </div>

        <div className="mt-20 grid gap-x-8 gap-y-16 lg:grid-cols-12 lg:gap-y-24">
          {collections.map((c, i) => {
            const l = layout[i % layout.length];
            return (
              <article key={c.slug} className={`${l.span} ${l.offset}`}>
                <Link
                  href={`/collections/${c.slug}/`}
                  className="group block"
                  data-cursor-label="EXPLORE"
                >
                  <Figure
                    photo={c.photo}
                    ratio={l.ratio}
                    sizes="(min-width: 1024px) 48vw, 92vw"
                    reveal="clip"
                  />
                  <div className="mt-6 flex items-start justify-between gap-8">
                    <div className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
                      <span className="eyebrow text-taupe">{c.label}</span>
                      <h3 className="display d-3 mt-3">{c.title}</h3>
                      <p className="mt-2 max-w-sm text-[0.9rem] text-ink/65">{c.tagline}</p>
                    </div>
                    <span
                      aria-hidden
                      className="mt-1 translate-y-1 text-lg text-ink/30 opacity-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:text-ink group-hover:opacity-100"
                    >
                      &#8599;
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { Star } from "lucide-react";
import { reviews, site } from "@/lib/site";
import { ArrowLink, Eyebrow } from "@/components/ui";

function Stars({ n }: { n: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: n }).map((_, i) => (
        <Star key={i} size={13} strokeWidth={0} fill="currentColor" className="text-brass" aria-hidden />
      ))}
    </span>
  );
}

export function Reviews() {
  const [featured, ...rest] = reviews;

  return (
    <section className="bg-ivory py-24 md:py-36" aria-labelledby="reviews-title">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-16">
          <div className="lg:col-span-4">
            <div data-reveal="">
              <Eyebrow>In their words</Eyebrow>
            </div>
            <h2 id="reviews-title" className="display d-2 mt-7" data-reveal="">
              {site.google.rating.toFixed(1)} on Google
            </h2>
            <p className="mt-4 text-[0.9rem] text-ink/65" data-reveal="">
              From {site.google.reviewCount} reviews. Three of them carry written
              comments, and those are reproduced here exactly as they were left.
            </p>
            <div className="mt-8" data-reveal="">
              <ArrowLink href={site.google.listing} external>
                See us on Google
              </ArrowLink>
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <blockquote data-reveal="">
              <Stars n={featured.rating} />
              <p className="display d-2 mt-6">&ldquo;{featured.text}&rdquo;</p>
              <footer className="mt-6 text-[0.8rem] uppercase tracking-[0.16em] text-ink/60">
                {featured.name} &middot; {featured.meta} &middot; {featured.when}
              </footer>
            </blockquote>

            <div className="mt-14 grid gap-px border border-ink/10 bg-ink/10 sm:grid-cols-2">
              {rest.map((r, i) => (
                <blockquote
                  key={r.name}
                  className="bg-ivory p-7"
                  data-reveal=""
                  style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
                >
                  <Stars n={r.rating} />
                  <p className="mt-4 text-[1.05rem] leading-snug text-ink/80">
                    &ldquo;{r.text}&rdquo;
                  </p>
                  <footer className="mt-5 text-[0.72rem] uppercase tracking-[0.16em] text-ink/60">
                    {r.name} &middot; {r.when}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

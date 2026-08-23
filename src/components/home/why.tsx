import Image from "next/image";
import { photos } from "@/lib/images";
import { pillars } from "@/lib/site";
import { Eyebrow } from "@/components/ui";

export function Why() {
  return (
    <section className="relative overflow-hidden bg-espresso py-24 text-ivory md:py-36" aria-labelledby="why-title">
      <Image
        src={photos.textureLight.src}
        alt=""
        aria-hidden
        fill
        quality={45}
        sizes="100vw"
        className="pointer-events-none object-cover opacity-[0.07] mix-blend-overlay"
      />

      <div className="shell relative">
        <div className="max-w-2xl">
          <div data-reveal="">
            <Eyebrow className="text-ivory/60">Why Ceramic Studio</Eyebrow>
          </div>
          <h2
            id="why-title"
            className="display d-1 mt-7"
            data-reveal=""
            style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
          >
            Surfaces with character. Spaces with intention.
          </h2>
        </div>

        <ol className="mt-20 grid gap-px border border-ivory/10 bg-ivory/10 md:grid-cols-2">
          {pillars.map((p, i) => (
            <li
              key={p.n}
              className="bg-espresso p-8 md:p-12"
              data-reveal=""
              style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
            >
              <span className="display text-[2.75rem] leading-none text-brass/70">{p.n}</span>
              <h3 className="display d-3 mt-6">{p.title}</h3>
              <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-ivory/60">
                {p.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

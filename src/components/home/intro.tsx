import { photos } from "@/lib/images";
import { ArrowLink, Eyebrow, Figure } from "@/components/ui";

const points = [
  {
    title: "Curated Materials",
    body: "A working range of tiles, stone-look surfaces and sanitaryware, kept coherent so pieces sit well together.",
  },
  {
    title: "Design-led Selection",
    body: "Choices made for the room, its light and its proportions, rather than picked off a page.",
  },
  {
    title: "Personal Guidance",
    body: "Time spent on format, finish and joint detail, in person, with the full pieces in front of you.",
  },
];

export function Intro() {
  return (
    <section className="relative bg-ivory pb-24 pt-28 md:pb-36 md:pt-40" aria-labelledby="intro-title">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-16">
          <div className="lg:col-span-5 lg:sticky lg:top-32 lg:self-start">
            <Figure
              photo={photos.introHall}
              ratio="3 / 4"
              sizes="(min-width: 1024px) 40vw, 92vw"
              reveal="clip"
              cursorLabel="VIEW"
            />
            <p className="mt-4 text-[0.7rem] leading-relaxed text-ink/60">
              Reference photography. Photo by {photos.introHall.credit} on Pexels.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div data-reveal="">
              <Eyebrow>The idea</Eyebrow>
            </div>
            <h2
              id="intro-title"
              className="display d-1 mt-7"
              data-reveal=""
              style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            >
              Materials shape the way a space feels.
            </h2>

            <div className="prose-body mt-9 max-w-xl" data-reveal="" style={{ "--reveal-delay": "150ms" } as React.CSSProperties}>
              <p>
                Two rooms of identical size can feel completely different, and
                usually the difference is the surface. Its colour under the local
                light, how matt or reflective it is, the size of each piece and
                the width of the joint between them.
              </p>
              <p>
                Ceramic Studio exists to help you find the surfaces that suit the
                character of your space. We stock tiles, ceramics, bathroom
                fittings and home surfaces in Davanagere, and we spend most of our
                time doing the part that a catalogue cannot do for you. Narrowing
                the field down to the three or four options that are actually right.
              </p>
            </div>

            <ul className="mt-14 divide-y divide-ink/10 border-y border-ink/10">
              {points.map((point, i) => (
                <li
                  key={point.title}
                  className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8"
                  data-reveal=""
                  style={{ "--reveal-delay": `${120 + i * 90}ms` } as React.CSSProperties}
                >
                  <h3 className="text-[0.78rem] uppercase tracking-[0.16em] text-ink">
                    {point.title}
                  </h3>
                  <p className="text-[0.95rem] leading-relaxed text-ink/60">{point.body}</p>
                </li>
              ))}
            </ul>

            <div className="mt-10" data-reveal="">
              <ArrowLink href="/about/">More about the studio</ArrowLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

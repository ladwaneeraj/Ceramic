import { photos } from "@/lib/images";
import { Figure, Eyebrow, ArrowLink } from "@/components/ui";

const trio = [
  {
    room: "Living Room",
    photo: photos.spaceLiving,
    note: "Warm stone underfoot, kept quiet so the furniture reads first.",
  },
  {
    room: "Bathroom",
    photo: photos.spaceBath,
    note: "The same family of tone, now doing the work of the whole room.",
  },
  {
    room: "Kitchen",
    photo: photos.spaceKitchen,
    note: "Carried through again, so the plan reads as one house.",
  },
];

export function ThreeSpaces() {
  return (
    <section className="bg-bone py-24 md:py-36" aria-labelledby="three-title">
      <div className="shell">
        <div className="max-w-3xl">
          <div data-reveal="">
            <Eyebrow>One material, three spaces</Eyebrow>
          </div>
          <h2
            id="three-title"
            className="display d-1 mt-7"
            data-reveal=""
            style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
          >
            A surface can change everything.
          </h2>
          <p
            className="lede mt-7 max-w-xl"
            data-reveal=""
            style={{ "--reveal-delay": "150ms" } as React.CSSProperties}
          >
            The same warm stone and timber palette, interpreted across three rooms
            of one home. Nothing here has been staged for us. It is a reference for
            how a single material decision carries through a plan.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {trio.map((item, i) => (
            <figure key={item.room}>
              <Figure
                photo={item.photo}
                ratio="4 / 5"
                sizes="(min-width: 768px) 31vw, 92vw"
                reveal="clip"
                cursorLabel="VIEW"
                className=""
              />
              <figcaption
                className="mt-5"
                data-reveal=""
                style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              >
                <span className="eyebrow text-taupe">{`0${i + 1}`}</span>
                <h3 className="display d-3 mt-2.5">{item.room}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-ink/65">{item.note}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-14" data-reveal="">
          <ArrowLink href="/contact/">Enquire about this look</ArrowLink>
        </div>
      </div>
    </section>
  );
}

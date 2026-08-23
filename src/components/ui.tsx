import Image from "next/image";
import Link from "next/link";
import type { Photo } from "@/lib/images";

export function Eyebrow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`eyebrow inline-flex items-center gap-3 text-taupe ${className}`}>
      <span aria-hidden className="h-px w-8 bg-current opacity-50" />
      {children}
    </span>
  );
}

/** The house link. Label plus an arrow that steps out on hover. */
export function ArrowLink({
  href,
  children,
  external = false,
  className = "",
  tone = "ink",
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  className?: string;
  tone?: "ink" | "ivory";
}) {
  const inner = (
    <>
      <span className="link-quiet">{children}</span>
      <span
        aria-hidden
        className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/al:translate-x-[3px] group-hover/al:-translate-y-[3px]"
      >
        &#8599;
      </span>
    </>
  );

  const cls = [
    "group/al inline-flex items-baseline gap-2 text-[0.8125rem] font-normal uppercase tracking-[0.16em]",
    tone === "ivory" ? "text-ivory" : "text-ink",
    className,
  ].join(" ");

  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** Solid CTA. Restrained, square, no gradient, no shadow. */
export function Button({
  href,
  children,
  variant = "solid",
  external = false,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "outline" | "ghost";
  external?: boolean;
  className?: string;
}) {
  const base =
    "group/btn inline-flex items-center justify-center gap-2.5 px-7 py-4 text-[0.75rem] uppercase tracking-[0.2em] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";
  const styles = {
    solid: "bg-espresso text-ivory hover:bg-ink",
    outline: "border border-ivory/45 text-ivory hover:bg-ivory hover:text-ink",
    ghost: "border border-ink/20 text-ink hover:bg-ink hover:text-ivory",
  }[variant];

  const inner = (
    <>
      {children}
      <span
        aria-hidden
        className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-[3px] group-hover/btn:-translate-y-[3px]"
      >
        &#8599;
      </span>
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} ${styles} ${className}`}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={`${base} ${styles} ${className}`}>
      {inner}
    </Link>
  );
}

/** All site imagery goes through here so aspect ratio, sizes and the
 *  reveal treatment stay consistent. */
export function Figure({
  photo,
  ratio = "4 / 5",
  sizes,
  priority = false,
  className = "",
  reveal = "clip",
  cursorLabel,
  quality = 78,
}: {
  photo: Photo;
  ratio?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  reveal?: "up" | "clip" | "blur" | false;
  cursorLabel?: string;
  quality?: number;
}) {
  return (
    <div
      className={`media ${className}`}
      style={{ aspectRatio: ratio }}
      {...(reveal ? { "data-reveal": reveal === "up" ? "" : reveal } : {})}
      {...(cursorLabel ? { "data-cursor-label": cursorLabel } : {})}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={quality}
        className="object-cover"
      />
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lede,
  align = "left",
  className = "",
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={[
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl",
        className,
      ].join(" ")}
    >
      <div data-reveal="">
        <Eyebrow>{eyebrow}</Eyebrow>
      </div>
      <h2 className="display d-1 mt-7" data-reveal="" style={{ "--reveal-delay": "90ms" } as React.CSSProperties}>
        {title}
      </h2>
      {lede ? (
        <p
          className="lede mt-7 max-w-xl"
          data-reveal=""
          style={
            {
              "--reveal-delay": "170ms",
              marginInline: align === "center" ? "auto" : undefined,
            } as React.CSSProperties
          }
        >
          {lede}
        </p>
      ) : null}
    </div>
  );
}

/** Structured data. Payloads are built from local constants only. */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/** Shared opening for every page other than the homepage. */
export function PageHero({
  eyebrow,
  title,
  lede,
  photo,
  priority = true,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  photo: Photo;
  priority?: boolean;
}) {
  return (
    <section className="relative flex min-h-[62svh] items-end overflow-hidden bg-charcoal pb-16 pt-40 md:min-h-[72svh] md:pb-24">
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        priority={priority}
        quality={70}
        sizes="100vw"
        className="object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/45 to-ink/30" />
      <div className="shell relative w-full">
        <p className="eyebrow text-ivory/60 opacity-0 animate-[fadeIn_0.9s_0.15s_both]">{eyebrow}</p>
        <h1 className="display d-1 mt-6 max-w-[16ch] text-ivory opacity-0 animate-[fadeIn_1s_0.28s_both]">
          {title}
        </h1>
        {lede ? (
          <p className="mt-7 max-w-xl text-[0.95rem] leading-relaxed text-ivory/70 opacity-0 animate-[fadeIn_1s_0.42s_both]">
            {lede}
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="shell pt-10">
      <ol className="flex flex-wrap items-center gap-2 text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">
        {trail.map((item, i) => (
          <li key={item.path} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden>/</span> : null}
            {i === trail.length - 1 ? (
              <span aria-current="page" className="text-ink/70">
                {item.name}
              </span>
            ) : (
              <Link href={item.path} className="link-quiet hover:text-ink">
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { Collections } from "@/components/home/collections";
import { Materials } from "@/components/home/materials";
import { Inspiration } from "@/components/home/inspiration";
import { ThreeSpaces } from "@/components/home/three-spaces";
import { Showroom } from "@/components/home/showroom";
import { Why } from "@/components/home/why";
import { Reviews } from "@/components/home/reviews";
import { ContactCta } from "@/components/home/contact-cta";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />

      <div className="relative z-10 bg-ivory">
        <div className="shell border-b border-ink/10 py-10">
          <p className="display d-3 max-w-4xl text-ink/70" data-reveal="">
            Designed to be seen. Chosen to be lived with.
          </p>
        </div>

        <Intro />
        <Collections />
        <Materials />
        <Inspiration />
        <ThreeSpaces />
        <Showroom />
        <Why />
        <Reviews />
        <ContactCta />
      </div>
    </>
  );
}

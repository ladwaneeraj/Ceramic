import type { Metadata } from "next";
import { photos } from "@/lib/images";
import { site, PHONE_DISPLAY } from "@/lib/site";
import { Breadcrumbs, Eyebrow, JsonLd, PageHero } from "@/components/ui";
import { EnquiryForm } from "@/components/enquiry-form";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Talk to Ceramic Studio, Davanagere about tiles, surfaces and bathroom fittings. Call +91 91108 09047, message on WhatsApp, or visit the studio in Ellamma Nagar.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact/" },
        ])}
      />
      <PageHero
        eyebrow="Contact"
        title="Let’s find the right surface for your space."
        lede="Tell us about the room. We will work back from the space to the material."
        photo={photos.introDining}
      />

      <Breadcrumbs
        trail={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact/" },
        ]}
      />

      <section className="shell py-20 md:py-28">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-x-16">
          <div className="lg:col-span-6">
            <EnquiryForm />
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div data-reveal="">
              <Eyebrow>Direct</Eyebrow>
            </div>
            <ul className="mt-7 divide-y divide-ink/10 border-y border-ink/10" data-reveal="">
              <li className="py-5">
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">Telephone</p>
                <a href={`tel:${site.phone.e164}`} className="display d-3 mt-2 block">
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li className="py-5">
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">WhatsApp</p>
                <a
                  href={site.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="display d-3 mt-2 block"
                >
                  Message the studio &#8599;
                </a>
              </li>
              <li className="py-5">
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">Studio</p>
                <address className="mt-2 text-[0.95rem] not-italic leading-relaxed text-ink/65">
                  {site.address.line1}
                  <br />
                  {site.address.line2}
                  <br />
                  {site.address.locality}
                  <br />
                  {site.address.city}, {site.address.state} {site.address.postalCode}
                </address>
                <a
                  href={site.google.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet mt-4 inline-block text-[0.72rem] uppercase tracking-[0.16em] text-ink/60"
                >
                  Get directions &#8599;
                </a>
              </li>
              <li className="py-5">
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">On Google</p>
                <a
                  href={site.google.listing}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet mt-2 inline-block text-[0.95rem] text-ink/65"
                >
                  {site.google.rating.toFixed(1)} from {site.google.reviewCount} reviews &#8599;
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

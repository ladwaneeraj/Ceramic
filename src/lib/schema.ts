import { site, hours, reviews, LAT, LNG } from "./site";

const abs = (path: string) => `${site.url.replace(/\/$/, "")}${path}`;

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": ["HomeGoodsStore", "LocalBusiness"],
  "@id": abs("/#business"),
  name: site.name,
  alternateName: `${site.name} ${site.city}`,
  description:
    "Ceramic Studio is a tiles, ceramics, bathroom fittings and home surfaces showroom in Davanagere, Karnataka.",
  url: abs("/"),
  telephone: site.phone.e164,
  image: abs("/og.jpg"),
  address: {
    "@type": "PostalAddress",
    streetAddress: `${site.address.line1}, ${site.address.line2}`,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  geo: { "@type": "GeoCoordinates", latitude: LAT, longitude: LNG },
  hasMap: site.google.listing,
  areaServed: [
    { "@type": "City", name: "Davanagere" },
    { "@type": "City", name: "Harihar" },
  ],
  openingHoursSpecification: hours
    .filter((h) => h.opens && h.closes)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${h.day}`,
      opens: h.opens,
      closes: h.closes,
    })),
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: site.google.rating,
    reviewCount: site.google.reviewCount,
    bestRating: 5,
    worstRating: 1,
  },
  review: reviews.map((r) => ({
    "@type": "Review",
    author: { "@type": "Person", name: r.name },
    reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
    reviewBody: r.text,
  })),
  sameAs: [
    site.social.instagram,
    site.social.facebook,
    site.google.listing,
  ].filter(Boolean),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": abs("/#website"),
  name: site.name,
  url: abs("/"),
  publisher: { "@id": abs("/#business") },
  inLanguage: "en-IN",
};

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

import type { MetadataRoute } from "next";
import { collections, site } from "@/lib/site";

const base = site.url.replace(/\/$/, "");

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const stamp = new Date();

  const pages: { path: string; priority: number; changeFrequency: "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, changeFrequency: "monthly" },
    { path: "/collections/", priority: 0.9, changeFrequency: "monthly" },
    { path: "/inspiration/", priority: 0.8, changeFrequency: "monthly" },
    { path: "/visit/", priority: 0.8, changeFrequency: "yearly" },
    { path: "/about/", priority: 0.6, changeFrequency: "yearly" },
    { path: "/contact/", priority: 0.7, changeFrequency: "yearly" },
    ...collections.map((c) => ({
      path: `/collections/${c.slug}/`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
  ];

  return pages.map((p) => ({
    url: `${base}${p.path}`,
    lastModified: stamp,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
}

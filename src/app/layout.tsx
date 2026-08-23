import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header, MobileBar } from "@/components/site-chrome";
import { Footer } from "@/components/footer";
import { Cursor, Loader, RevealObserver, SmoothScroll } from "@/components/experience";
import { localBusinessSchema, websiteSchema } from "@/lib/schema";
import { JsonLd } from "@/components/ui";
import { site } from "@/lib/site";
import "./globals.css";

/* Fonts are vendored in src/fonts so the build never depends on a
   network call to Google. Latin subset only, which is all this site uses. */
const cormorant = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-300-italic.woff2", weight: "300", style: "italic" },
    { path: "../fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  variable: "--font-cormorant",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const inter = localFont({
  src: [{ path: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" }],
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

const description =
  "Ceramic Studio is a premium tiles, ceramics and bathroom fittings showroom in Davanagere. Floor and wall tiles, natural surfaces, sanitaryware and material guidance for spaces designed to be lived in.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Ceramic Studio, Davanagere | Premium Tiles, Surfaces and Bathroom Fittings",
    template: "%s | Ceramic Studio Davanagere",
  },
  description,
  applicationName: site.name,
  keywords: [
    "Ceramic Studio Davanagere",
    "tiles showroom Davanagere",
    "ceramic tiles Davanagere",
    "bathroom tiles Davanagere",
    "floor tiles Davanagere",
    "wall tiles Davanagere",
    "sanitaryware Davanagere",
    "premium tiles Karnataka",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: site.url,
    siteName: site.name,
    title: "Ceramic Studio, Davanagere",
    description,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Ceramic Studio, a tiles and surfaces showroom in Davanagere",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ceramic Studio, Davanagere",
    description,
    images: ["/og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  formatDetection: { telephone: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#f7f3ed",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${inter.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.pexels.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://images.pexels.com" />
        <JsonLd data={[localBusinessSchema, websiteSchema]} />
      </head>
      <body>
        <Loader />
        <SmoothScroll />
        <RevealObserver />
        <Cursor />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileBar />
      </body>
    </html>
  );
}

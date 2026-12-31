"use client";

import { usePathname } from "next/navigation";
import { Header, MobileBar } from "@/components/site-chrome";
import { Footer } from "@/components/footer";
import { Cursor, Loader, RevealObserver, SmoothScroll } from "@/components/experience";

/**
 * The public website's chrome. The ERP under /erp provides its own full
 * application shell, so none of this — header, footer, smooth scroll or the
 * custom cursor — is mounted there.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/erp")) return <>{children}</>;

  return (
    <>
      <Loader />
      <SmoothScroll />
      <RevealObserver />
      <Cursor />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <MobileBar />
    </>
  );
}

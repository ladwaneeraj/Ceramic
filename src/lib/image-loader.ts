type LoaderArgs = { src: string; width: number; quality?: number };

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * next/image needs a loader when there is no server to optimise on.
 * Pexels' CDN resizes on the fly, so we forward the width next/image
 * asks for and let it emit a genuine srcset. Local files just get the
 * GitHub Pages base path prepended.
 */
export default function imageLoader({ src, width }: LoaderArgs): string {
  if (src.startsWith("https://images.pexels.com/")) {
    const url = new URL(src);
    url.search = "";
    url.searchParams.set("auto", "compress");
    url.searchParams.set("cs", "tinysrgb");
    url.searchParams.set("w", String(width));
    return url.toString();
  }

  if (/^https?:\/\//.test(src) || src.startsWith("data:")) return src;

  return `${BASE_PATH}${src}`;
}

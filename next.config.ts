import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages.
 * NEXT_PUBLIC_BASE_PATH is "/Ceramic" in CI and "" for local dev.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    // GitHub Pages has no image optimiser, so we hand sizing to the
    // Pexels CDN through a custom loader. Real srcsets, no server.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [400, 640, 828, 1080, 1280, 1600, 1920, 2400],
    imageSizes: [128, 200, 280, 384],
  },
};

export default nextConfig;

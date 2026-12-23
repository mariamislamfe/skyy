import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The store reads a local SQLite database synchronously, so we use the classic
  // ISR model (route-level `revalidate` + revalidatePath on admin saves).
  cacheComponents: false,
  serverExternalPackages: ["better-sqlite3", "sharp"],
  poweredByHeader: false,
  turbopack: { root: __dirname },
  images: {
    qualities: [60, 75, 85],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600, 2000],
    remotePatterns: [
      { protocol: "https", hostname: "skkyco.com", pathname: "/cdn/shop/files/**" },
      { protocol: "https", hostname: "review-images.judgeme.com" },
    ],
    localPatterns: [{ pathname: "/media/**" }, { pathname: "/images/**" }, { pathname: "/hero/**" }, { pathname: "/products/**" }],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
  },
  // old Shopify URLs keep working (links on instagram, google results)
  async redirects() {
    return [
      { source: "/products/midnight-creme-30ml", destination: "/products/midnight-creme", permanent: true },
      { source: "/products/by-the-stars-50ml", destination: "/products/by-the-stars", permanent: true },
      { source: "/products/by-the-stars-perfume-pil", destination: "/products/by-the-stars-perfume-oil", permanent: true },
      { source: "/pages/discover-skky", destination: "/pages/discover", permanent: true },
      { source: "/collections/frontpage", destination: "/collections/all", permanent: true },
      { source: "/cart", destination: "/checkout", permanent: false },
      { source: "/collections/:c/products/:p", destination: "/products/:p", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;

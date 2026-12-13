import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  devIndicators: false,
  serverExternalPackages: [],
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    // Stary katalog demo (/czesci) zastąpiony katalogiem z Shopera (/sklep).
    return [
      { source: "/czesci", destination: "/sklep", permanent: true },
      { source: "/czesci/:path*", destination: "/sklep", permanent: true },
    ];
  },
};

export default nextConfig;

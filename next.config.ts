import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Foto produk diunggah lewat Server Action (maks. 3 MB per foto).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }],
  },
};

export default nextConfig;

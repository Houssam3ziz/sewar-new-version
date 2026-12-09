import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    qualities: [75, 100],
    remotePatterns: [new URL("https://sewaradmin.cloud/media/**")],
  },
};

export default nextConfig;

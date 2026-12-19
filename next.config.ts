import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "sewaradmin.cloud",
        port: "",
        pathname: "/media/**",
      },
      {
        protocol: "https",
        hostname: "erb.sewaradmin.cloud",
        port: "",
        pathname: "/storage/**",
      },
    ],
  },
};

export default nextConfig;

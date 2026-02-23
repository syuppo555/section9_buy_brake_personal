import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://backend:8000/api/:path*",
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "thumbnail.image.rakuten.co.jp",
      },
      {
        protocol: "https",
        hostname: "item.rakuten.co.jp",
      },
      {
        protocol: "https",
        hostname: "hbb.afl.rakuten.co.jp",
      },
    ],
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport
    ? { output: "export", images: { unoptimized: true }, assetPrefix: "." }
    : {
        // The old /about and /contact pages now live as sections on the home page.
        async redirects() {
          return [
            { source: "/about", destination: "/#about", permanent: true },
            { source: "/contact", destination: "/#contact", permanent: true },
          ];
        },
      }),
};

export default nextConfig;

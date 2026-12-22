import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // The browser calls /api/... on OUR domain, and Next.js forwards it to the Express server.
  // To the browser the API and the site are the same origin, so:
  //  - the auth cookie is first-party (Safari and incognito Chrome block third-party cookies)
  //  - no CORS is needed
  //  - proxy.ts can see the cookie and protect pages before they render
  rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.API_URL ?? "http://localhost:5000"}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

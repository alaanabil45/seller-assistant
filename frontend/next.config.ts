import type { NextConfig } from "next";

// Where the FastAPI backend runs. Override with BACKEND_URL if it ever moves.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // The proxy rejects bodies over 10 MB and waits only 30 s by default.
    // Large CSV uploads need more of both.
    proxyClientMaxBodySize: "200mb",
    proxyTimeout: 600_000,
  },
  cacheComponents: true,
  partialPrefetching: true,

  // Proxy: /api/sales/summary  ->  http://127.0.0.1:8000/sales/summary
  // This avoids CORS errors without touching the backend.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;
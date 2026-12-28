import path from "node:path";
if (process.platform === "win32")
  process.env.NEXT_TEST_WASM_DIR = path.resolve(
    "node_modules/@next/swc-wasm-nodejs",
  );
export default {
  experimental: { cpus: 3 },
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["pg", "@electric-sql/pglite", "sharp"],
  outputFileTracingIncludes: {
    "/*": ["./db/*.sql", "./public/*.webp", "./public/potter-logo.png"],
  },
  async headers() {
    return [
      {
        source: "/:file([a-zA-Z0-9-]+\\.(?:webp|png|jpg|svg))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/:path*",
        headers: Object.entries({
          "Strict-Transport-Security": "max-age=31536000",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "SAMEORIGIN",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy":
            "camera=(), microphone=(), geolocation=(), payment=()",
          "Content-Security-Policy":
            "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' " +
            (process.env.NODE_ENV === "development" ? "'unsafe-eval' " : "") +
            "https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.google-analytics.com; connect-src 'self' blob: https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};

import { cpSync, existsSync } from "node:fs";

// Keep the original repository galleries available under /assets.
if (existsSync("assets") && !existsSync("public/assets")) {
  cpSync("assets", "public/assets", { recursive: true });
}

export default {
  poweredByHeader: false,
  trailingSlash: true,
  devIndicators: false,
  experimental: { cpus: 2 },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Permissions-Policy',
            value: 'geolocation=(self), camera=(), microphone=()',
          },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value:
              "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
          },
        ],
      },
    ]
  },
}

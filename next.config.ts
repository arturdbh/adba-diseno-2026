import type { NextConfig } from "next";

const isHostingerStaticExport = process.env.HOSTINGER_EXPORT === "1";
const isProduction = process.env.NODE_ENV === "production";

const BASE_SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

// CSP only in production: Next.js dev mode needs eval for React Refresh.
const SECURITY_HEADERS = isProduction
  ? [
      ...BASE_SECURITY_HEADERS,
      {
        key: "Content-Security-Policy",
        value:
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self'; frame-src https://www.google.com https://maps.google.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
      },
    ]
  : BASE_SECURITY_HEADERS;

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  ...(isHostingerStaticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
      }
    : {
        async headers() {
          return [
            {
              source: "/images/:path*",
              headers: [
                {
                  // Public images are not content-hashed: keep a short cache so
                  // replacing a file with the same name still reaches visitors.
                  key: "Cache-Control",
                  value: "public, max-age=0, must-revalidate",
                },
              ],
            },
            {
              source: "/(.*)",
              headers: SECURITY_HEADERS,
            },
          ];
        },
      }),
};

export default nextConfig;

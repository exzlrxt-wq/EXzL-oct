import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.resolve(__dirname, "../..");
// Only point Turbopack at the monorepo root locally when next is hoisted there;
// standalone Vercel builds (exzlrxt-wq/EXzL-oct) install next inside this directory.
const isMonorepoHoisted =
  fs.existsSync(path.join(monorepoRoot, "turbo.json")) &&
  fs.existsSync(path.join(monorepoRoot, "node_modules/next/package.json")) &&
  !fs.existsSync(path.join(__dirname, "node_modules/next/package.json"));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  ...(isMonorepoHoisted ? { turbopack: { root: monorepoRoot } } : {}),
  images: {
    // Bypass .next/dev/cache/images on local macOS exFAT drives where AppleDouble
    // ._* sidecar files corrupt Next's cached webp responses in development.
    unoptimized: process.env.NODE_ENV === "development",
    remotePatterns: [],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // Prevent your site from being iframed (clickjacking)
          { key: "X-Frame-Options", value: "DENY" },
          // Stop browsers sniffing MIME types
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Only send referrer on same-origin
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Force HTTPS for 1 year
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          // Disable browser features you don't use
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Basic Content Security Policy
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com", // unsafe-inline needed for Next.js inline scripts; GTM/GA4 for optional analytics
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com",
              "media-src 'self'",
              "connect-src 'self' https://api.resend.com https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com",
              "frame-ancestors 'none'",
            ].join("; "),
          },
        ],
      },
      // Cache static assets aggressively at Cloudflare & Vercel edge
      {
        source: "/system/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/videos/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/(.*\\.png|.*\\.svg|.*\\.jpg|.*\\.webp|.*\\.ico)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;

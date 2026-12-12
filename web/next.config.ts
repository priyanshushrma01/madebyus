import type { NextConfig } from "next";
import { BUSINESS_PHONE } from "./src/config/site";

/**
 * Production guard: never ship placeholder contact details. `next build` and `next start` run with
 * NODE_ENV=production. The numbers default to BUSINESS_PHONE in src/config/site.ts; env vars may override them.
 * For a local test build only: ALLOW_PLACEHOLDER_CONTACT=1 npm run build
 */
if (process.env.NODE_ENV === "production" && process.env.ALLOW_PLACEHOLDER_CONTACT !== "1") {
  const missing = ["NEXT_PUBLIC_PHONE", "NEXT_PUBLIC_WHATSAPP"].filter((k) => {
    const v = (process.env[k] || BUSINESS_PHONE).replace(/\D/g, "");
    return v.length < 12 || /^910+$/.test(v);
  });
  if (missing.length) {
    throw new Error(`Refusing a production build with placeholder contact details. Set real values for: ${missing.join(", ")}`);
  }
}

const nextConfig: NextConfig = {
  devIndicators: false,
  // PGlite (local dev database) ships WASM files and must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
  },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

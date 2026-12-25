import type { NextConfig } from "next";

// Serve only static assets on the Vercel project alias. Keep the storefront,
// navigation, session cookies and order requests on the customer's domain.
const assetOrigin =
  process.env.VERCEL_ENV === "production" && process.env.NEXT_PUBLIC_SITE_URL === "https://dymokolhi.ru"
    ? "https://kopchenyi-dymok-olhi-vercel-2026.vercel.app"
    : "";

const nextConfig: NextConfig = {
  assetPrefix: assetOrigin,
  env: { NEXT_PUBLIC_ASSET_ORIGIN: assetOrigin },
  images: { unoptimized: true },
  typedRoutes: true,
};

export default nextConfig;

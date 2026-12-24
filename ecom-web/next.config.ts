import type { NextConfig } from "next";

const AUTH_SERVICE_PREFIXES = ["auth", "users", "roles", "permissions"];

export const PRODUCT_SERVICE_PREFIXES = [
  "products",
  "categories",
  "brands",
  "attributes",
  "variants",
  "variant-prices",
  "product-images",
  "variant-images",
  "product-attributes",
  "product-statuses",
];

const authServiceUrl = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL;
console.log("authServiceUrl", authServiceUrl);
const productServiceUrl = process.env.NEXT_PUBLIC_PRODUCT_SERVICE_URL;

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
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
  async rewrites() {
    return [
      ...AUTH_SERVICE_PREFIXES.map((prefix) => ({
        source: `/api/${prefix}/:path*`,
        destination: `${authServiceUrl}/api/${prefix}/:path*`,
      })),
      ...AUTH_SERVICE_PREFIXES.map((prefix) => ({
        source: `/api/${prefix}`,
        destination: `${authServiceUrl}/api/${prefix}`,
      })),
      ...PRODUCT_SERVICE_PREFIXES.map((prefix) => ({
        source: `/api/${prefix}/:path*`,
        destination: `${productServiceUrl}/api/${prefix}/:path*`,
      })),
      ...PRODUCT_SERVICE_PREFIXES.map((prefix) => ({
        source: `/api/${prefix}`,
        destination: `${productServiceUrl}/api/${prefix}`,
      })),
    ];
  },
};

export default nextConfig;

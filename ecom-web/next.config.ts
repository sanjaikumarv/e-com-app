import type { NextConfig } from 'next';

const apiGatewayUrl =
  process.env.API_GATEWAY_URL ??
  process.env.AUTH_SERVICE_URL ??
  'http://localhost:3000';

const productServiceUrl =
  process.env.PRODUCT_SERVICE_URL ?? apiGatewayUrl;

const PRODUCT_SERVICE_PREFIXES = [
  'products',
  'categories',
  'brands',
  'attributes',
  'variants',
  'variant-prices',
  'product-images',
  'variant-images',
  'product-attributes',
  'product-statuses',
];

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async rewrites() {
    return [
      ...PRODUCT_SERVICE_PREFIXES.map((prefix) => ({
        source: `/api/${prefix}/:path*`,
        destination: `${productServiceUrl}/api/${prefix}/:path*`,
      })),
      ...PRODUCT_SERVICE_PREFIXES.map((prefix) => ({
        source: `/api/${prefix}`,
        destination: `${productServiceUrl}/api/${prefix}`,
      })),
      {
        source: '/api/:path*',
        destination: `${apiGatewayUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

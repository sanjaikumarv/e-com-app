import type { NextConfig } from 'next';

const authServiceUrl = process.env.AUTH_SERVICE_URL ?? 'http://localhost:3000';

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
      {
        source: '/api/:path*',
        destination: `${authServiceUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

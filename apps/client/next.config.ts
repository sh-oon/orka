import type { NextConfig } from 'next';

const serverUrl = process.env.API_URL || 'http://localhost:4000';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['http://10.10.10.48'],
  transpilePackages: ['@a2a/ui', '@a2a/utils', '@a2a/tokens', '@a2a/types'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${serverUrl}/:path*`,
      },
      {
        source: '/auth/:path*',
        destination: `${serverUrl}/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;

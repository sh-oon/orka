import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  allowedDevOrigins: ['http://10.10.10.48'],
  transpilePackages: ['@orka/ui', '@orka/utils', '@orka/tokens', '@orka/types'],
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/database-tool',
  assetPrefix: '/database-tool/',
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;

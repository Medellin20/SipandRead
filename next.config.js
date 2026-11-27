/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  async redirects() {
    return [{ source: '/', destination: '/accueil', permanent: false }];
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;

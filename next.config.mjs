/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.oppeinhome.com',
      },
      {
        protocol: 'https',
        hostname: 'oppeinhome.com',
      },
      {
        protocol: 'http',
        hostname: 'oppeinhome.com',
      },
    ],
  },
};

export default nextConfig;

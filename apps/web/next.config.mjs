/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@typequest/typing-engine', '@typequest/shared', '@typequest/design-tokens'],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;

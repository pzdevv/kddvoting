import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    '10.*.*.*',
    '192.168.*.*',
    '172.*.*.*',
    'localhost',
    '127.0.0.1',
    '0.0.0.0',
  ],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;

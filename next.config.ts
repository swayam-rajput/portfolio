import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images:{
    remotePatterns:[
      {
        protocol:'https',
        hostname:'images.unsplash.com',
      },
      {
        protocol:'https',
        hostname:'raw.githubusercontent.com',
      }
    ]
  },
  // Step 3: Ensure /llms.txt is served as text/plain
  async headers() {
    return [
      {
        source: '/llms.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain' },
        ],
      },
    ];
  },
};

export default nextConfig;

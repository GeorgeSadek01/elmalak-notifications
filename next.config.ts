import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // When developing on a LAN you may access the dev server via a network IP
  // (for example: http://192.168.1.113:3000). Next.js will warn about cross
  // origin requests to /_next/* unless the origin is explicitly allowed.
  // Add your local network origin(s) here to silence that warning.
  // See: https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins
  allowedDevOrigins: [
    // common local origins used in this project
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://192.168.1.113:3000',
  ],
};

export default nextConfig;

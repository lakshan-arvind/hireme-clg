import path from 'node:path';
import { fileURLToPath } from 'node:url';

// HIREME_API_TARGET lets test runs point the proxy at an isolated backend.
const apiTarget = process.env.HIREME_API_TARGET || 'http://127.0.0.1:8000';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The repo root also has a package-lock.json; build from this folder.
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
  poweredByHeader: false,
  // The browser calls same-origin /api/v1/*; Next forwards it to FastAPI.
  // Set NEXT_PUBLIC_API_BASE_URL to call a deployed API directly instead.
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: `${apiTarget}/api/v1/:path*` },
      { source: '/health', destination: `${apiTarget}/health` },
    ];
  },
  async redirects() {
    return [
      { source: '/dashboard/student', destination: '/student/dashboard', permanent: false },
      { source: '/dashboard/student/:path*', destination: '/student/dashboard', permanent: false },
      { source: '/company', destination: '/dashboard/company', permanent: false },
    ];
  },
};

export default nextConfig;

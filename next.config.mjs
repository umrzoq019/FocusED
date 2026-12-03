/** @type {import('next').NextConfig} */
const nextConfig = {
  // ─── Performance (optimized for 4GB RAM / Celeron) ───
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,

  // Reduce dev-mode memory usage
  experimental: {
    workerThreads: false,
    cpus: 1,
    turbopackFileSystemCacheForDev: false,
  },

  async headers() {
    return [
      {
        source: '/fonts/:file.woff2',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://web.telegram.org; object-src 'none'; base-uri 'self'; form-action 'self'",
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;


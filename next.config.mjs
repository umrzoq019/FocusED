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
    // Default merging folds unrelated route styles (writing room, contact, updates) into chunks every page loads.
    cssChunking: false,
  },

  // Common guesses for public pages lead to the real page instead of a 404.
  async redirects() {
    const to = (destination, ...sources) => sources.map(source => ({ source, destination, permanent: true }));
    return [
      ...to('/university', '/university-hub', '/uni-hub', '/universities'),
      ...to('/register', '/signup', '/sign-up'),
      ...to('/login', '/signin', '/sign-in'),
      ...to('/mock-exams', '/practice'),
    ];
  },

  async headers() {
    return [
      {
        source: '/fonts/:file.woff2',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // Media files keep their names when replaced, so cache for a week and revalidate quietly
        // rather than forever; browsers stop re-requesting them on every visit.
        source: '/:dir(media|audio|icons|downloads)/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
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
            value: "frame-ancestors 'self' https://web.telegram.org; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests",
          },
          {
            // The old XSS auditor is removed from browsers and could itself leak data; '0' is the current advice.
            key: 'X-XSS-Protection',
            value: '0',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            // Speaking practice records from the microphone on FocusED's own pages.
            value: 'camera=(), microphone=(self), geolocation=(), browsing-topics=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;


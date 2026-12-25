import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Share-image fonts are read with fs at request time. Next does not trace fs reads, so they are listed here.
  outputFileTracingIncludes: {
    '/[locale]/og/writing/[slug]': [
      './src/app/fonts/og/ArdaipekCard-450.ttf',
      './src/app/fonts/og/ArdaipekCard-650.ttf',
    ],
  },
  experimental: {
    // Enables React's <ViewTransition> (see src/components/view-transition.tsx).
    viewTransition: true,
  },
}

export default nextConfig

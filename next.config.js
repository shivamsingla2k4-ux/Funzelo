/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable transpilation of the SDK package
  transpilePackages: ['@rovela-ai/sdk'],

  // Next.js 16 blocks dev-only requests (HMR WebSocket included) from any
  // origin other than `localhost` by default. Sandbox previews are served
  // cross-origin via Blaxel's proxy on hostnames like
  //   <hash>.<region>.preview.bl.run  (e.g. abc...88.us-was-1.preview.bl.run)
  // The matcher Next uses (server/app-render/csrf-protection.js → `isCsrfOriginAllowed`)
  // is segment-by-segment: a single `*` matches ONE label only, so
  // `*.preview.bl.run` matches `foo.preview.bl.run` but NOT
  // `foo.us-was-1.preview.bl.run` (two leading labels). Use `**` for
  // cross-label matching — survives Blaxel adding new regions later.
  // See: https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins
  allowedDevOrigins: ['**.preview.bl.run', '**.bl.run'],

  // Hide Next.js dev badge — merchants see the sandbox preview during edit
  // sessions and the badge looks like a bug to non-technical users. No-op in
  // production builds (badge only renders in `next dev`).
  devIndicators: false,

  // Skip TypeScript build-time check. The sandbox runs `next dev` continuously
  // during merchant edits — type errors surface immediately in the preview, so
  // by the time we redeploy, the code is already validated. Re-checking on
  // Vercel's build container is wasted time. Belt-and-suspenders only since
  // Turbopack itself doesn't run tsc.
  typescript: { ignoreBuildErrors: true },

  // THE WIN: Turbopack filesystem cache for production builds. Vercel
  // preserves `.next/cache` between deploys; without this flag, Turbopack
  // ignores it and rebuilds everything from scratch each time (~55s).
  // With the flag, warm rebuilds reuse cached compiler artifacts and drop
  // to ~10-15s.
  //
  // Empirically validated (2026-05-13): sandbox build time goes from 24s
  // warm → 5s warm with this flag enabled. Translation for Vercel:
  // first deploy of a new project stays ~55s (cold), every subsequent
  // deploy drops to ~10-15s. Opt-in experimental flag in Next.js 16,
  // expected to graduate to stable.
  experimental: {
    turbopackFileSystemCacheForBuild: true,
  },

  // Image domains for Unsplash, CDNs, and R2 storage
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https',
        hostname: '*.cloudflare.com',
      },
      // R2 storage domains
      {
        protocol: 'https',
        hostname: '*.r2.dev',
      },
      {
        protocol: 'https',
        hostname: '*.r2.cloudflarestorage.com',
      },
    ],
  },

  // Serve the AI-assistant identity file (public/llms.txt, written during
  // generation) as Markdown, and keep it out of the search index — it's an
  // identity / anti-hallucination signal for ChatGPT / Perplexity / Claude,
  // not a ranking page.
  async headers() {
    return [
      {
        source: '/llms.txt',
        headers: [
          { key: 'Content-Type', value: 'text/markdown; charset=utf-8' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ]
  },

}

module.exports = nextConfig

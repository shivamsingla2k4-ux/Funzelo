import { NextRequest, NextResponse } from 'next/server'

/**
 * Canonical-host redirect (SEO / trust).
 *
 * A deployed store answers on several hosts that all serve identical content:
 *   - the Rovela deployment URL        ( *.rovela.app )
 *   - Vercel's deployment aliases      ( *.vercel.app, including per-deploy hashes )
 *   - the merchant's own custom domain ( e.g. mystore.com ), once verified
 *
 * With no single canonical host, search engines and AI shopping crawlers index
 * EVERY host as a separate site — duplicate content, diluted ranking, and the
 * platform's *.rovela.app / *.vercel.app URLs surfacing in Google instead of the
 * merchant's brand. (This is exactly what happened to early stores.)
 *
 * Fix: derive the canonical host from NEXT_PUBLIC_APP_URL — the merchant's live
 * URL, which the platform points at the custom domain once it verifies and then
 * triggers a rebuild so this value is re-inlined. When that canonical host is a
 * real custom domain and a request arrives on a DIFFERENT host, 308-redirect to
 * the canonical host (preserving path, query, method, and body).
 *
 * Strictly gated: it only ever fires when the canonical host is a real custom
 * domain. While a store still lives on *.rovela.app (no custom domain yet), or
 * inside the sandbox / preview ( *.bl.run ) or on localhost, the canonical host
 * is NOT a custom domain, so nothing redirects and there are no loops.
 *
 * NEXT_PUBLIC_APP_URL is inlined at build time, so this constant is resolved
 * once per cold start with the value baked into the deployment.
 */

function resolveCanonicalHost(): string | null {
  const raw = process.env.NEXT_PUBLIC_APP_URL || ''
  if (!raw) return null

  let host: string
  try {
    host = new URL(raw).host.toLowerCase()
  } catch {
    return null
  }

  // Only a real custom domain is a valid redirect target. Platform + preview +
  // local hosts are never canonical.
  if (
    !host ||
    host.endsWith('.rovela.app') ||
    host.endsWith('.vercel.app') ||
    host.endsWith('.bl.run') ||
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1')
  ) {
    return null
  }

  return host
}

const CANONICAL_HOST = resolveCanonicalHost()

export function proxy(request: NextRequest) {
  if (!CANONICAL_HOST) return NextResponse.next()

  // `host` includes the port when non-standard; strip it for comparison.
  const requestHost = (request.headers.get('host') || '').toLowerCase().split(':')[0]
  if (
    !requestHost ||
    requestHost === CANONICAL_HOST ||
    requestHost === 'localhost' ||
    requestHost === '127.0.0.1'
  ) {
    return NextResponse.next()
  }

  const url = new URL(request.url)
  url.protocol = 'https:'
  url.host = CANONICAL_HOST
  url.port = ''
  // 308 (permanent + method/body preserving) so Google consolidates ranking
  // signals onto the canonical host and POSTs to API routes are not broken.
  return NextResponse.redirect(url, 308)
}

export const config = {
  // Run on everything EXCEPT Next internals, static assets, and ACME / domain
  // verification paths (served by the platform, not the app). The redirect must
  // still cover pages, API routes, sitemap.xml, robots.txt, and OG images.
  matcher: ['/((?!_next/static|_next/image|_next/data|\\.well-known|favicon\\.ico).*)'],
}

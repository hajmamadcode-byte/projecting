import type { NextRequest } from "next/server";

/* ----------------------------- Rate limiting ----------------------------- */
// A small in-memory token bucket. On serverless each instance keeps its own
// map, which is enough to blunt brute-force and floods; a shared store
// (Redis/Upstash) can be swapped in later without changing call sites.

type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

export type RateResult = { ok: boolean; retryAfter: number };

export function rateLimit(key: string, limit: number, windowMs: number): RateResult {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (existing.count >= limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((existing.reset - now) / 1000)) };
  }
  existing.count += 1;
  return { ok: true, retryAfter: 0 };
}

/** Best-effort client IP from proxy headers. */
export function clientIp(request: NextRequest): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? request.headers.get("cf-connecting-ip") ?? "unknown";
}

/** Combine IP + scope so different endpoints have independent buckets. */
export function rateKey(request: NextRequest, scope: string): string {
  return `${scope}:${clientIp(request)}`;
}

/* --------------------------- Custom domains --------------------------- */

const DOMAIN_RE =
  /^(?=.{1,253}$)(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/i;

/** Validate a bare domain (no scheme, no path, no port). */
export function isValidDomain(value: string): boolean {
  const v = value.trim().toLowerCase();
  if (v.length > 253) return false;
  if (v.startsWith(".") || v.endsWith(".")) return false;
  return DOMAIN_RE.test(v);
}

/** Normalize a user-entered domain to a bare lowercase host. */
export function normalizeDomain(input: string): string {
  let v = input.trim().toLowerCase();
  v = v.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "");
  return v;
}

/** Hosts that belong to the platform itself and must never be treated as custom. */
export function isPlatformHost(host: string): boolean {
  const h = host.toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (h.endsWith(".vercel.app")) return true;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site) {
    try {
      if (new URL(site).host.toLowerCase() === h) return true;
    } catch {
      /* ignore */
    }
  }
  return false;
}
import { NextRequest, NextResponse } from "next/server";

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}

const stores = new Map<string, Map<string, { count: number; resetAt: number }>>();

function getStore(config: RateLimitConfig): Map<string, { count: number; resetAt: number }> {
  let store = stores.get(config.keyPrefix);
  if (store) return store;
  store = new Map();
  stores.set(config.keyPrefix, store);
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of store.entries()) {
      if (value.resetAt < now) store.delete(key);
    }
  }, config.windowMs);
  return store;
}

export function rateLimit(config: RateLimitConfig) {
  return async function (request: NextRequest): Promise<NextResponse | null> {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() 
      || request.headers.get("x-real-ip") 
      || "unknown";
    const key = `${config.keyPrefix}:${ip}`;
    const store = getStore(config);
    const now = Date.now();
    
    let record = store.get(key);
    if (!record || record.resetAt < now) {
      record = { count: 0, resetAt: now + config.windowMs };
      store.set(key, record);
    }
    
    record.count++;
    
    const remaining = Math.max(0, config.maxRequests - record.count);
    const reset = new Date(record.resetAt).toISOString();
    
    if (record.count > config.maxRequests) {
      const response = NextResponse.json(
        { error: "تعداد درخواست‌ها بیش از حد مجاز است. بعداً تلاش کنید." },
        { status: 429 }
      );
      response.headers.set("Retry-After", String(Math.ceil((record.resetAt - now) / 1000)));
      response.headers.set("X-RateLimit-Limit", String(config.maxRequests));
      response.headers.set("X-RateLimit-Remaining", "0");
      response.headers.set("X-RateLimit-Reset", reset);
      return response;
    }
    
    const response = NextResponse.next();
    response.headers.set("X-RateLimit-Limit", String(config.maxRequests));
    response.headers.set("X-RateLimit-Remaining", String(remaining));
    response.headers.set("X-RateLimit-Reset", reset);
    return null;
  };
}

export const loginRateLimit = rateLimit({ windowMs: 15 * 60 * 1000, maxRequests: 5, keyPrefix: "login" });
export const registerRateLimit = rateLimit({ windowMs: 60 * 60 * 1000, maxRequests: 3, keyPrefix: "register" });
export const apiRateLimit = rateLimit({ windowMs: 60 * 1000, maxRequests: 60, keyPrefix: "api" });
export const ticketRateLimit = rateLimit({ windowMs: 5 * 60 * 1000, maxRequests: 10, keyPrefix: "ticket" });
export const authRateLimit = rateLimit({ windowMs: 15 * 60 * 1000, maxRequests: 10, keyPrefix: "auth" });
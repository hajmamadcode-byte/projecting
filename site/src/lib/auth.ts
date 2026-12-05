import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "arman_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // ۷ روز (ثانیه)

/** کلید مخفی امضا — در production حتماً از env خوانده می‌شود */
function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET تنظیم نشده یا کوتاه است (حداقل ۱۶ کاراکتر).");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  uid: string;
  email: string;
  name: string;
  role: string;
};

/* ----------------------------- قفل موقت پس از خطاهای تکراری ----------------------------- */

type FailRecord = { count: number; lockedUntil: number };
const loginFails = new Map<string, FailRecord>();

const MAX_LOGIN_FAILS = 5;
const LOCKOUT_MS = 15 * 60_000; // ۱۵ دقیقه

export function isLoginLocked(key: string): { locked: boolean; retryAfter: number } {
  const rec = loginFails.get(key);
  if (!rec) return { locked: false, retryAfter: 0 };
  const now = Date.now();
  if (rec.lockedUntil > now) {
    return { locked: true, retryAfter: Math.ceil((rec.lockedUntil - now) / 1000) };
  }
  loginFails.delete(key);
  return { locked: false, retryAfter: 0 };
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const rec = loginFails.get(key) ?? { count: 0, lockedUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_LOGIN_FAILS) {
    rec.lockedUntil = now + LOCKOUT_MS;
  }
  loginFails.set(key, rec);
}

export function clearLoginFailures(key: string): void {
  loginFails.delete(key);
}

/** هش کردن رمز عبور با bcrypt (cost=12) */
export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

/** بررسی صحت رمز عبور */
export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** ساخت توکن JWT امضاشده */
export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

/** اعتبارسنجی و استخراج توکن */
export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.uid === "string" &&
      typeof payload.email === "string" &&
      typeof payload.name === "string" &&
      typeof payload.role === "string"
    ) {
      return payload as unknown as SessionPayload;
    }
    return null;
  } catch {
    return null;
  }
}

/** ذخیره کوکی امن (httpOnly) */
export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

/** حذف کوکی نشست */
export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** خواندن نشست جاری از کوکی */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

/** دریافت کاربر کامل از دیتابیس بر اساس نشست (برای صفحات محافظت‌شده) */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  return prisma.user.findUnique({
    where: { id: session.uid },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      bio: true,
      role: true,
      vip: true,
      banned: true,
      warning: true,
      createdAt: true,
    },
  }).then((u) => (u && !u.banned ? u : null));
}

/* ----------------------------- پنل مدیریت /admin ----------------------------- */

/** آیا درخواست دهنده نقش administrator در دیتابیس دارد؟ (بدون رمز مسبقاً تعریف‌شده) */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return Boolean(user && user.role === "admin");
}
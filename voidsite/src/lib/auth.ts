import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "voidstar_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET تنظیم نشده یا کوتاه است (حداقل ۱۶ کاراکتر).");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  uid: string;
  username: string;
  role: string;
};

/* ----------------------------- قفل موقت پس از خطاهای ورود ----------------------------- */

type FailRecord = { count: number; lockedUntil: number };
const loginFails = new Map<string, FailRecord>();
let lastLoginSweep = 0;
const MAX_LOGIN_RECORDS = 20_000;

function sweepLoginFailures(now: number) {
  if (now - lastLoginSweep < 60_000 && loginFails.size < MAX_LOGIN_RECORDS) return;
  lastLoginSweep = now;
  for (const [key, record] of loginFails) {
    if (record.lockedUntil <= now) loginFails.delete(key);
  }
  while (loginFails.size >= MAX_LOGIN_RECORDS) {
    const oldest = loginFails.keys().next().value;
    if (!oldest) break;
    loginFails.delete(oldest);
  }
}

const MAX_LOGIN_FAILS = 5;
const LOCKOUT_MS = 15 * 60_000;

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
  sweepLoginFailures(now);
  const rec = loginFails.get(key) ?? { count: 0, lockedUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_LOGIN_FAILS) rec.lockedUntil = now + LOCKOUT_MS;
  loginFails.set(key, rec);
}

export function clearLoginFailures(key: string): void {
  loginFails.delete(key);
}

/** هش رمز عبور با bcrypt (هزینه ۱۲) */
export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

/** بررسی رمز عبور */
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
export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.uid === "string" &&
      typeof payload.username === "string" &&
      typeof payload.role === "string"
    ) {
      return payload as unknown as SessionPayload;
    }
    return null;
  } catch {
    return null;
  }
}

/** ذخیره کوکی امن httpOnly */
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

/** خواندن نشست جاری */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

/** کاربر کامل از دیتابیس بر اساس نشست */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.uid },
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      banned: true,
      warning: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return user && !user.banned ? user : null;
}

/** آیا کاربر جاری ادمین است؟ */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return Boolean(user && user.role === "admin");
}

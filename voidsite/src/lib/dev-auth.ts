import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const DEV_COOKIE = "voidstar_dev";
const DEV_MAX_AGE = 30 * 60; // ۳۰ دقیقه

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET تنظیم نشده یا کوتاه است (حداقل ۱۶ کاراکتر).");
  }
  return new TextEncoder().encode(secret);
}

/** هش رمز عبور بخش آپلود توسعه‌دهنده — در متغیر محیطی DEV_PASSWORD_HASH ذخیره می‌شود */
export function getDevPasswordHash(): string | null {
  const hash = process.env.DEV_PASSWORD_HASH;
  return hash && hash.length > 20 ? hash : null;
}

/** ساخت توکن کوتاه‌مدت دسترسی آپلود */
export async function signDevToken(): Promise<string> {
  return new SignJWT({ purpose: "dev-upload" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DEV_MAX_AGE}s`)
    .sign(getSecret());
}

/** بررسی توکن دسترسی آپلود */
export async function verifyDevToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload.purpose === "dev-upload";
  } catch {
    return false;
  }
}

/** ذخیره کوکی دسترسی آپلود (httpOnly) */
export async function setDevCookie(token: string) {
  const store = await cookies();
  store.set(DEV_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DEV_MAX_AGE,
  });
}

/** آیا درخواست جاری دسترسی معتبر آپلود دارد؟ */
export async function hasDevAccess(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(DEV_COOKIE)?.value;
  if (!token) return false;
  return verifyDevToken(token);
}

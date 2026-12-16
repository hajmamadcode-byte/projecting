import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie, signSession } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "minecraft-login", 8, 60_000);
  if (blocked) return blocked;

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "کد نامعتبر است." }, { status: 400 });
  }
  const code = typeof body === "object" && body !== null && "code" in body
    ? String((body as { code?: unknown }).code ?? "").trim()
    : "";
  if (!/^\d{8}$/.test(code)) {
    return NextResponse.json({ error: "کد باید دقیقاً ۸ رقم باشد." }, { status: 400 });
  }

  const apiBase = process.env.MINEWEBLINK_API_URL?.replace(/\/+$/, "");
  if (!apiBase) {
    return NextResponse.json({ error: "اتصال MineWebLink روی سایت تنظیم نشده است." }, { status: 503 });
  }

  try {
    const exchange = await fetch(`${apiBase}/v1/site/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!exchange.ok) {
      return NextResponse.json({ error: "کد منقضی شده یا معتبر نیست. از داخل Lobby کد تازه بگیر." }, { status: 401 });
    }
    const result = await exchange.json() as { accessToken?: string; player?: { uuid?: string; username?: string } };
    if (!result.accessToken) throw new Error("Missing MineWebLink access token");

    // Verify the token with the MineWebLink API before trusting its identity claims.
    const identityResponse = await fetch(`${apiBase}/v1/site/me`, {
      headers: { Authorization: `Bearer ${result.accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!identityResponse.ok) throw new Error("MineWebLink identity verification failed");
    const identity = await identityResponse.json() as { player?: { uuid?: string; username?: string } };
    const uuid = identity.player?.uuid;
    const username = identity.player?.username;
    if (!uuid || !username || !/^[A-Za-z0-9_]{3,16}$/.test(username)) {
      throw new Error("Invalid player identity from MineWebLink");
    }

    let user = await prisma.user.findUnique({ where: { minecraftUuid: uuid } });
    if (!user) {
      const sameName = await prisma.user.findFirst({ where: { username: { equals: username, mode: "insensitive" } } });
      if (sameName?.minecraftUuid && sameName.minecraftUuid !== uuid) {
        return NextResponse.json({ error: "این نام کاربری قبلاً به حساب Minecraft دیگری متصل شده است." }, { status: 409 });
      }
      if (sameName) {
        user = await prisma.user.update({ where: { id: sameName.id }, data: { minecraftUuid: uuid, username, lastSeen: new Date() } });
      } else {
        const unusablePassword = randomBytes(48).toString("base64url");
        user = await prisma.user.create({ data: {
          username,
          minecraftUuid: uuid,
          passwordHash: await hashPassword(unusablePassword),
          role: "user",
          lastSeen: new Date(),
        } });
      }
    } else {
      user = await prisma.user.update({ where: { id: user.id }, data: { username, lastSeen: new Date() } });
    }

    if (user.banned) {
      return NextResponse.json({ error: "دسترسی این حساب محدود شده است." }, { status: 403 });
    }
    const session = await signSession({ uid: user.id, username: user.username, role: user.role });
    await setSessionCookie(session);
    return NextResponse.json({ ok: true, username: user.username, role: user.role });
  } catch (error) {
    console.error("MineWebLink login failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "سرویس ورود بازی موقتاً در دسترس نیست." }, { status: 502 });
  }
}

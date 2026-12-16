import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { guard } from "@/lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HOST = "voidstarmc.spwn.ir";
const PORT = 7717;
type Status = { online: boolean; players: number; maxPlayers: number; version: string | null; latencyMs: number | null; checkedAt: string };
let cached: { value: Status; at: number } | null = null;
let pending: Promise<Status> | null = null;

function readVarInt(buffer: Buffer, offset: number): { value: number; size: number } | null {
  let value = 0;
  let size = 0;
  while (size < 5) {
    if (offset + size >= buffer.length) return null;
    const byte = buffer[offset + size];
    value |= (byte & 0x7f) << (7 * size);
    size++;
    if ((byte & 0x80) === 0) return { value, size };
  }
  throw new Error("Invalid VarInt");
}

function encodeVarInt(value: number): Buffer {
  const out: number[] = [];
  let n = value >>> 0;
  do {
    let byte = n & 0x7f;
    n >>>= 7;
    if (n !== 0) byte |= 0x80;
    out.push(byte);
  } while (n !== 0);
  return Buffer.from(out);
}

function encodeString(value: string): Buffer {
  const data = Buffer.from(value, "utf8");
  return Buffer.concat([encodeVarInt(data.length), data]);
}

async function pingServer(): Promise<Status> {
  const started = Date.now();
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: HOST, port: PORT });
    let buffer = Buffer.alloc(0);
    let finished = false;
    const done = (value: Status) => {
      if (finished) return;
      finished = true;
      socket.destroy();
      resolve(value);
    };
    const offline = (): Status => ({ online: false, players: 0, maxPlayers: 0, version: null, latencyMs: null, checkedAt: new Date().toISOString() });
    socket.setTimeout(4000);
    socket.once("timeout", () => done(offline()));
    socket.once("error", () => done(offline()));
    socket.once("connect", () => {
      const handshakeData = Buffer.concat([
        encodeVarInt(0), encodeVarInt(767), encodeString(HOST), Buffer.from([PORT >> 8, PORT & 0xff]), encodeVarInt(1),
      ]);
      const handshake = Buffer.concat([encodeVarInt(handshakeData.length), handshakeData]);
      const requestData = Buffer.from([1, 0]); // packet length 1, status request packet id 0
      socket.write(Buffer.concat([handshake, requestData]));
    });
    socket.on("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      try {
        const packetLength = readVarInt(buffer, 0);
        if (!packetLength) return;
        const packetStart = packetLength.size;
        if (buffer.length < packetStart + packetLength.value) return;
        const packetId = readVarInt(buffer, packetStart);
        if (!packetId || packetId.value !== 0) return done(offline());
        const stringLength = readVarInt(buffer, packetStart + packetId.size);
        if (!stringLength) return;
        const jsonStart = packetStart + packetId.size + stringLength.size;
        const jsonEnd = jsonStart + stringLength.value;
        if (buffer.length < jsonEnd) return;
        const data = JSON.parse(buffer.toString("utf8", jsonStart, jsonEnd)) as {
          version?: { name?: string };
          players?: { online?: number; max?: number };
        };
        done({
          online: true,
          players: Number.isFinite(data.players?.online) ? Number(data.players?.online) : 0,
          maxPlayers: Number.isFinite(data.players?.max) ? Number(data.players?.max) : 0,
          version: typeof data.version?.name === "string" ? data.version.name : null,
          latencyMs: Date.now() - started,
          checkedAt: new Date().toISOString(),
        });
      } catch {
        done(offline());
      }
    });
  });
}

export async function GET(request: NextRequest) {
  const blocked = guard(request, "minecraft-live-status", 30, 60_000);
  if (blocked) return blocked;
  if (cached && Date.now() - cached.at < 8_000) {
    return NextResponse.json(cached.value, { headers: { "Cache-Control": "no-store" } });
  }
  if (!pending) {
    pending = pingServer().then((value) => {
      cached = { value, at: Date.now() };
      return value;
    }).finally(() => { pending = null; });
  }
  const value = await pending;
  return NextResponse.json(value, { headers: { "Cache-Control": "no-store" } });
}

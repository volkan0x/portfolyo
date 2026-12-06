import { Redis } from "@upstash/redis";
import { createHash, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

interface SignEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

const commentsKey = "guestbook:comments";
const hasRedisEnv =
  !!process.env.UPSTASH_REDIS_REST_URL &&
  !!process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = hasRedisEnv ? Redis.fromEnv() : null;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!redis) {
    return NextResponse.json(
      { error: "Guestbook storage is not configured." },
      { status: 503 },
    );
  }

  try {
    const comments = await redis.lrange<SignEntry>(commentsKey, 0, 49);
    return NextResponse.json({ comments });
  } catch {
    return NextResponse.json(
      { error: "Guestbook is temporarily unavailable." },
      { status: 503 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!redis) {
    return NextResponse.json(
      { error: "Guestbook storage is not configured." },
      { status: 503 },
    );
  }

  const origin = request.headers.get("origin");
  if (origin && new URL(origin).origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 10_000) {
    return NextResponse.json({ error: "Message is too large." }, { status: 413 });
  }

  let body: { name?: unknown; message?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (name.length > 40) {
    return NextResponse.json(
      { error: "Name must be 40 characters or fewer." },
      { status: 400 },
    );
  }
  if (!message || message.length > 1000) {
    return NextResponse.json(
      { error: "Message must be between 1 and 1000 characters." },
      { status: 400 },
    );
  }

  const clientIp =
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("user-agent") ||
    "unknown";
  const ipHash = createHash("sha256").update(clientIp).digest("hex");

  try {
    const rateLimit = await redis.set(`guestbook:rate:${ipHash}`, "1", {
      nx: true,
      ex: 30,
    });
    if (!rateLimit) {
      return NextResponse.json(
        { error: "Please wait 30 seconds before posting again." },
        { status: 429 },
      );
    }

    const comment: SignEntry = {
      id: randomUUID(),
      name: name.replace(/[\u0000-\u001f\u007f]/g, "") || "Anonymous",
      message: message.replace(/\u0000/g, ""),
      createdAt: new Date().toISOString(),
    };

    await redis.lpush(commentsKey, comment);
    await redis.ltrim(commentsKey, 0, 49);

    return NextResponse.json({ comment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Your message could not be posted. Please try again." },
      { status: 503 },
    );
  }
}
import { NextResponse } from "next/server";
import { eventsCollection, type AnalyticsEvent, type EventType } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TYPES: EventType[] = ["page_view", "click"];

function asString(v: unknown, max = 2048): string | undefined {
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  if (!s) return undefined;
  return s.length > max ? s.slice(0, max) : s;
}

function asNumber(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return undefined;
}

export async function POST(req: Request) {
  let payload: any;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const session_id = asString(payload?.session_id, 128);
  const type = asString(payload?.type, 32) as EventType | undefined;
  const url = asString(payload?.url, 2048);
  const tsRaw = payload?.timestamp;

  if (!session_id || !type || !url || !ALLOWED_TYPES.includes(type)) {
    return NextResponse.json({ error: "missing_or_invalid_fields" }, { status: 400 });
  }

  const ts = typeof tsRaw === "string" ? new Date(tsRaw) : new Date();
  const timestamp = isNaN(ts.getTime()) ? new Date() : ts;

  const doc: AnalyticsEvent = {
    session_id,
    type,
    url,
    timestamp,
    viewport_w: asNumber(payload?.viewport_w),
    viewport_h: asNumber(payload?.viewport_h),
    referrer: asString(payload?.referrer, 2048),
    user_agent: asString(payload?.user_agent, 512),
  };

  if (type === "click") {
    doc.x = asNumber(payload?.x);
    doc.y = asNumber(payload?.y);
    doc.target_tag = asString(payload?.target_tag, 32);
    doc.target_text = asString(payload?.target_text, 200);
  }

  try {
    const events = await eventsCollection();
    await events.insertOne(doc);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: any) {
    console.error("insert error", err);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}

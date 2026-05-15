import { NextResponse } from "next/server";
import { eventsCollection } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session_id = params.id;
  if (!session_id) {
    return NextResponse.json({ error: "missing_session_id" }, { status: 400 });
  }
  try {
    const events = await eventsCollection();
    const docs = await events
      .find({ session_id }, { projection: { _id: 0, user_agent: 0 } })
      .sort({ timestamp: 1 })
      .limit(2000)
      .toArray();
    return NextResponse.json({ session_id, events: docs });
  } catch (err) {
    console.error("session events error", err);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
}

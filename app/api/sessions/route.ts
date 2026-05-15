import { NextResponse } from "next/server";
import { eventsCollection } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const events = await eventsCollection();
    const rows = await events
      .aggregate([
        {
          $group: {
            _id: "$session_id",
            total_events: { $sum: 1 },
            page_views: { $sum: { $cond: [{ $eq: ["$type", "page_view"] }, 1, 0] } },
            clicks: { $sum: { $cond: [{ $eq: ["$type", "click"] }, 1, 0] } },
            first_seen: { $min: "$timestamp" },
            last_seen: { $max: "$timestamp" },
          },
        },
        { $sort: { last_seen: -1 } },
        { $limit: 500 },
        {
          $project: {
            _id: 0,
            session_id: "$_id",
            total_events: 1,
            page_views: 1,
            clicks: 1,
            first_seen: 1,
            last_seen: 1,
          },
        },
      ])
      .toArray();
    return NextResponse.json({ sessions: rows });
  } catch (err) {
    console.error("sessions error", err);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
}

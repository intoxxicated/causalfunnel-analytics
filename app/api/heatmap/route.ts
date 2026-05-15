import { NextResponse } from "next/server";
import { eventsCollection } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");
  try {
    const events = await eventsCollection();

    if (!url) {
      const urls = await events
        .aggregate([
          { $match: { type: "click" } },
          { $group: { _id: "$url", clicks: { $sum: 1 } } },
          { $sort: { clicks: -1 } },
          { $limit: 100 },
          { $project: { _id: 0, url: "$_id", clicks: 1 } },
        ])
        .toArray();
      return NextResponse.json({ urls });
    }

    const points = await events
      .find(
        { type: "click", url },
        { projection: { _id: 0, x: 1, y: 1, viewport_w: 1, viewport_h: 1, timestamp: 1 } }
      )
      .sort({ timestamp: -1 })
      .limit(5000)
      .toArray();

    return NextResponse.json({ url, points });
  } catch (err) {
    console.error("heatmap error", err);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
}

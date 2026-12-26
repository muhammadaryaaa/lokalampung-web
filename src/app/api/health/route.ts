import { NextResponse } from "next/server";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { REGIONS_15 } from "@/data/regions";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "lokalampung-web",
    entries: CULTURE_ENTRIES.length,
    regions: REGIONS_15.length,
    aiEnabled: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
}

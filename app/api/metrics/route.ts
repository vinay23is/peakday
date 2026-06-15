import { NextRequest, NextResponse } from "next/server";
import { readStore } from "@/lib/storage";
import { computePeakScore } from "@/lib/peak-score";

export async function GET(_req: NextRequest) {
  const store = await readStore();
  const peakScore = computePeakScore(store.metrics);
  return NextResponse.json({
    metrics: store.metrics,
    hourly: store.hourly,
    peakScore,
  });
}

export const dynamic = "force-dynamic";

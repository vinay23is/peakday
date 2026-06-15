import { NextRequest, NextResponse } from "next/server";
import { patchMetrics, appendHourly } from "@/lib/storage";

const API_KEY = process.env.PEAKDAY_API_KEY;

function authorized(req: NextRequest): boolean {
  if (!API_KEY) return true;
  const key =
    req.headers.get("x-api-key") ||
    req.nextUrl.searchParams.get("key");
  return key === API_KEY;
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { hourly, ...metricsPatch } = body as {
    hourly?: { hour: number; steps: number; heartRate: number; stress: number };
    [key: string]: unknown;
  };

  if (hourly) {
    await appendHourly(hourly);
  }

  const updated = await patchMetrics(metricsPatch as never);
  return NextResponse.json({ ok: true, metrics: updated });
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { readStore } = await import("@/lib/storage");
  const store = await readStore();
  return NextResponse.json(store);
}

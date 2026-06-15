import { NextResponse } from "next/server";
import { patchMetrics, writeStore, readStore } from "@/lib/storage";

export async function POST() {
  const store = await readStore();
  store.hourly = [];

  const now = new Date().getHours();
  for (let h = 0; h <= now; h++) {
    store.hourly.push({
      hour: h,
      steps: Math.round(Math.random() * 800 + 200),
      heartRate: Math.round(Math.random() * 20 + 65),
      stress: Math.round(Math.random() * 40 + 20),
    });
  }

  await writeStore(store);

  await patchMetrics({
    steps: 7842,
    stepGoal: 10000,
    activeCalories: 420,
    restingCalories: 1820,
    exerciseMinutes: 38,
    standHours: 10,
    heartRate: { current: 72, resting: 58, max: 142 },
    hrv: 54,
    bloodOxygen: 98,
    sleep: {
      totalMinutes: 435,
      deepMinutes: 82,
      remMinutes: 110,
      lightMinutes: 210,
      awakeMinutes: 33,
      quality: 74,
    },
    stress: 32,
    phoneUsageMinutes: 87,
    phonePickups: 34,
    exertion: 68,
    vo2Max: 48,
    bodyBattery: 74,
    readinessScore: 81,
  });

  return NextResponse.json({ ok: true, message: "Seeded with demo data" });
}

import { DayStore, DailyMetrics, HourlyDataPoint } from "./types";

const KV_KEY = "peakday:today";

function todayDate(): string {
  return new Date().toISOString().split("T")[0];
}

function defaultMetrics(): DailyMetrics {
  return {
    date: todayDate(),
    steps: 0,
    stepGoal: 10000,
    activeCalories: 0,
    restingCalories: 0,
    exerciseMinutes: 0,
    standHours: 0,
    heartRate: { current: 0, resting: 0, max: 0 },
    hrv: 0,
    bloodOxygen: 0,
    sleep: {
      totalMinutes: 0,
      deepMinutes: 0,
      remMinutes: 0,
      lightMinutes: 0,
      awakeMinutes: 0,
      quality: 0,
    },
    stress: 0,
    phoneUsageMinutes: 0,
    phonePickups: 0,
    exertion: 0,
    vo2Max: 0,
    bodyBattery: 100,
    readinessScore: 0,
    updatedAt: new Date().toISOString(),
  };
}

function defaultStore(): DayStore {
  return { metrics: defaultMetrics(), hourly: [] };
}

// ── KV (Vercel production) ────────────────────────────────────────────────

async function kvRead(): Promise<DayStore | null> {
  try {
    const { kv } = await import("@vercel/kv");
    const store = await kv.get<DayStore>(KV_KEY);
    if (!store) return null;
    if (store.metrics.date !== todayDate()) {
      await kv.del(KV_KEY);
      return null;
    }
    return store;
  } catch {
    return null;
  }
}

async function kvWrite(store: DayStore): Promise<void> {
  try {
    const { kv } = await import("@vercel/kv");
    // Expire at midnight + 1h to auto-clean old data
    const msUntilExpiry =
      new Date(todayDate() + "T25:00:00Z").getTime() - Date.now();
    await kv.set(KV_KEY, store, { px: Math.max(msUntilExpiry, 3600000) });
  } catch {
    // ignore
  }
}

// ── File (local dev fallback) ─────────────────────────────────────────────

async function fileRead(): Promise<DayStore | null> {
  try {
    const fs = await import("fs");
    const path = await import("path");
    const file = path.join(process.cwd(), ".data", "today.json");
    if (!fs.existsSync(file)) return null;
    const store: DayStore = JSON.parse(fs.readFileSync(file, "utf-8"));
    if (store.metrics.date !== todayDate()) return null;
    return store;
  } catch {
    return null;
  }
}

async function fileWrite(store: DayStore): Promise<void> {
  try {
    const fs = await import("fs");
    const path = await import("path");
    const dir = path.join(process.cwd(), ".data");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "today.json"), JSON.stringify(store, null, 2));
  } catch {
    // ignore
  }
}

// ── Public API ────────────────────────────────────────────────────────────

const isVercel = !!process.env.VERCEL;

export async function readStore(): Promise<DayStore> {
  const store = isVercel ? await kvRead() : await fileRead();
  return store ?? defaultStore();
}

export async function writeStore(store: DayStore): Promise<void> {
  if (isVercel) {
    await kvWrite(store);
  } else {
    await fileWrite(store);
  }
}

export async function patchMetrics(patch: Partial<DailyMetrics>): Promise<DailyMetrics> {
  const store = await readStore();
  store.metrics = {
    ...store.metrics,
    ...patch,
    date: todayDate(),
    updatedAt: new Date().toISOString(),
  };
  await writeStore(store);
  return store.metrics;
}

export async function appendHourly(point: HourlyDataPoint): Promise<void> {
  const store = await readStore();
  const idx = store.hourly.findIndex((h) => h.hour === point.hour);
  if (idx >= 0) store.hourly[idx] = point;
  else store.hourly.push(point);
  store.hourly.sort((a, b) => a.hour - b.hour);
  await writeStore(store);
}

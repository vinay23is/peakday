"use client";

interface SleepData {
  totalMinutes: number;
  deepMinutes: number;
  remMinutes: number;
  lightMinutes: number;
  awakeMinutes: number;
  quality: number;
}

function fmt(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function SleepBreakdown({ sleep }: { sleep: SleepData }) {
  const total = sleep.totalMinutes || 1;
  const stages = [
    { label: "Deep", value: sleep.deepMinutes, color: "#4f46e5" },
    { label: "REM", value: sleep.remMinutes, color: "#7c3aed" },
    { label: "Light", value: sleep.lightMinutes, color: "#6366f1" },
    { label: "Awake", value: sleep.awakeMinutes, color: "#374151" },
  ];

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-widest uppercase text-zinc-500">Sleep</span>
        <span className="text-xs text-zinc-500">Quality {sleep.quality}%</span>
      </div>
      <div className="flex items-end gap-1">
        <span className="text-3xl font-black text-white">{fmt(sleep.totalMinutes)}</span>
      </div>
      <div className="h-3 rounded-full overflow-hidden flex gap-0.5">
        {stages.map((s) => (
          <div
            key={s.label}
            style={{
              width: `${(s.value / total) * 100}%`,
              background: s.color,
              minWidth: s.value > 0 ? "4px" : 0,
            }}
          />
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {stages.map((s) => (
          <div key={s.label} className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span className="text-xs text-zinc-500">{s.label}</span>
            </div>
            <span className="text-sm font-bold text-white">{fmt(s.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

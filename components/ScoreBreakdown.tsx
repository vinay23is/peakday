"use client";

import { PeakScore } from "@/lib/types";
import { peakColor } from "@/lib/peak-score";

export default function ScoreBreakdown({ peak }: { peak: PeakScore }) {
  const pillars = [
    { label: "Movement", score: peak.movement },
    { label: "Recovery", score: peak.recovery },
    { label: "Focus", score: peak.focus },
    { label: "Vitals", score: peak.vitals },
  ];

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
      <span className="text-xs font-semibold tracking-widest uppercase text-zinc-500">Score Breakdown</span>
      <div className="grid grid-cols-2 gap-3">
        {pillars.map((p) => (
          <div key={p.label} className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400">{p.label}</span>
              <span className="text-xs font-bold" style={{ color: peakColor(p.score) }}>{p.score}</span>
            </div>
            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${p.score}%`, background: peakColor(p.score), transition: "width 0.7s ease" }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-zinc-800 pt-4 flex flex-col gap-2">
        {peak.breakdown.map((b) => (
          <div key={b.label} className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: peakColor(b.score) }} />
            <span className="text-xs text-zinc-400 w-14 flex-shrink-0">{b.label}</span>
            <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${b.score}%`, background: peakColor(b.score) }}
              />
            </div>
            <span className="text-xs text-zinc-500 w-20 text-right truncate">{b.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

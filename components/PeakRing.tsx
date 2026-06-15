"use client";

import { peakColor, peakLabel } from "@/lib/peak-score";

interface Props {
  score: number;
  size?: number;
}

export default function PeakRing({ score, size = 200 }: Props) {
  const r = (size / 2) * 0.8;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;
  const color = peakColor(score);
  const label = peakLabel(score);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", top: 0, left: 0 }}>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#1a1a2e"
          strokeWidth={size * 0.07}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={size * 0.07}
          strokeDasharray={`${filled} ${circumference - filled}`}
          strokeDashoffset={circumference / 4}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color})`, transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div className="flex flex-col items-center z-10">
        <span className="text-5xl font-black" style={{ color }}>{score}</span>
        <span className="text-sm font-semibold tracking-widest uppercase mt-1" style={{ color }}>{label}</span>
        <span className="text-xs text-zinc-500 mt-0.5">Peak Score</span>
      </div>
    </div>
  );
}

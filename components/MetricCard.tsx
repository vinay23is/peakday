"use client";

import { ReactNode } from "react";
import { clsx } from "clsx";

interface Props {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  accent?: string;
  progress?: number;
  className?: string;
}

export default function MetricCard({ label, value, sub, icon, accent = "#4f9eff", progress, className }: Props) {
  return (
    <div
      className={clsx(
        "relative bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-3 overflow-hidden",
        className
      )}
    >
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${accent}, transparent 70%)` }}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-widest uppercase text-zinc-500">{label}</span>
        <span style={{ color: accent }}>{icon}</span>
      </div>
      <div>
        <span className="text-3xl font-black text-white">{value}</span>
        {sub && <span className="text-sm text-zinc-500 ml-2">{sub}</span>}
      </div>
      {progress !== undefined && (
        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.min(100, progress)}%`, background: accent }}
          />
        </div>
      )}
    </div>
  );
}

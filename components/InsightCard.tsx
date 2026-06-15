"use client";

import { DailyMetrics, PeakScore } from "@/lib/types";
import { Lightbulb } from "lucide-react";

function getInsights(m: DailyMetrics, peak: PeakScore): string[] {
  const insights: string[] = [];

  if (peak.overall >= 80) {
    insights.push("You're in peak state today — ideal for high-focus, demanding work.");
  } else if (peak.overall >= 60) {
    insights.push("Solid day. Push through your most important tasks in the morning.");
  } else if (peak.overall >= 40) {
    insights.push("Moderate energy. Batch easy tasks and protect deep work time.");
  } else {
    insights.push("Low peak score. Prioritize recovery over output today.");
  }

  if (m.hrv >= 60) {
    insights.push("HRV is strong — your nervous system is ready for stress and challenge.");
  } else if (m.hrv > 0 && m.hrv < 35) {
    insights.push("HRV is low — avoid pushing hard. Light movement and rest help recovery.");
  }

  if (m.sleep.totalMinutes > 0 && m.sleep.totalMinutes < 360) {
    insights.push("Short sleep detected. Expect slower cognition — avoid major decisions if possible.");
  } else if (m.sleep.deepMinutes > 0 && m.sleep.deepMinutes >= 90) {
    insights.push("Great deep sleep — memory consolidation and repair are well-supported.");
  }

  if (m.stress >= 70) {
    insights.push("Stress is high. A 10-min walk or breathing exercise can reset your baseline.");
  } else if (m.stress <= 30 && m.stress > 0) {
    insights.push("Stress is low — great state for creative and strategic thinking.");
  }

  if (m.phoneUsageMinutes >= 120) {
    insights.push("Phone usage is high. Try phone-free blocks to reclaim focus time.");
  } else if (m.phonePickups >= 40) {
    insights.push("High pickup count breaks flow. Try leaving your phone in another room.");
  }

  if (m.steps >= m.stepGoal) {
    insights.push("Step goal hit! Movement is fueling your energy and focus.");
  } else if (m.steps > 0 && m.steps < m.stepGoal * 0.3) {
    insights.push("Low movement so far. A short walk between tasks boosts blood flow and clarity.");
  }

  if (m.bodyBattery <= 30 && m.bodyBattery > 0) {
    insights.push("Body battery is depleted. This isn't the day to skip recovery.");
  }

  return insights.slice(0, 3);
}

export default function InsightCard({ metrics, peak }: { metrics: DailyMetrics; peak: PeakScore }) {
  const insights = getInsights(metrics, peak);
  if (insights.length === 0) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Lightbulb size={14} className="text-amber-400" />
        <span className="text-xs font-semibold tracking-widest uppercase text-zinc-500">Today&apos;s Insights</span>
      </div>
      <div className="flex flex-col gap-2">
        {insights.map((insight, i) => (
          <div key={i} className="flex gap-3 items-start">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
            <p className="text-sm text-zinc-300 leading-snug">{insight}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

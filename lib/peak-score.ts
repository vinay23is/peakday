import { DailyMetrics, PeakScore } from "./types";

function clamp(val: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, val));
}

function scoreSteps(steps: number, goal: number): number {
  if (goal === 0) return 0;
  return clamp((steps / goal) * 100);
}

function scoreSleep(totalMinutes: number, quality: number): number {
  const ideal = 480;
  const durationScore = clamp(100 - Math.abs(totalMinutes - ideal) / 4.8);
  return clamp((durationScore * 0.6 + quality * 0.4));
}

function scoreHRV(hrv: number): number {
  if (hrv === 0) return 50;
  // HRV 20-80ms typical range — higher is better recovery
  return clamp(((hrv - 20) / 60) * 100);
}

function scoreStress(stress: number): number {
  // stress 0-100, lower is better
  return clamp(100 - stress);
}

function scorePhone(minutes: number, pickups: number): number {
  const timeScore = clamp(100 - (minutes / 300) * 100);
  const pickupScore = clamp(100 - (pickups / 80) * 100);
  return clamp((timeScore * 0.6 + pickupScore * 0.4));
}

function scoreExertion(minutes: number, exertion: number): number {
  const minScore = clamp((minutes / 45) * 100);
  const exScore = clamp(exertion);
  return clamp((minScore * 0.5 + exScore * 0.5));
}

function scoreO2(spo2: number): number {
  if (spo2 === 0) return 50;
  if (spo2 >= 98) return 100;
  if (spo2 >= 95) return clamp(60 + (spo2 - 95) * 13.3);
  return clamp((spo2 - 90) * 12);
}

export function computePeakScore(m: DailyMetrics): PeakScore {
  const stepsScore = scoreSteps(m.steps, m.stepGoal);
  const sleepScore = scoreSleep(m.sleep.totalMinutes, m.sleep.quality);
  const hrvScore = scoreHRV(m.hrv);
  const stressScore = scoreStress(m.stress);
  const phoneScore = scorePhone(m.phoneUsageMinutes, m.phonePickups);
  const exertionScore = scoreExertion(m.exerciseMinutes, m.exertion);
  const o2Score = scoreO2(m.bloodOxygen);

  const movement = clamp((stepsScore * 0.5 + exertionScore * 0.5));
  const recovery = clamp((sleepScore * 0.5 + hrvScore * 0.3 + o2Score * 0.2));
  const focus = clamp((phoneScore * 0.7 + stressScore * 0.3));
  const vitals = clamp((hrvScore * 0.4 + stressScore * 0.3 + o2Score * 0.3));

  const overall = clamp(
    movement * 0.3 + recovery * 0.3 + focus * 0.2 + vitals * 0.2
  );

  return {
    overall: Math.round(overall),
    movement: Math.round(movement),
    recovery: Math.round(recovery),
    focus: Math.round(focus),
    vitals: Math.round(vitals),
    breakdown: [
      {
        label: "Steps",
        score: Math.round(stepsScore),
        weight: 15,
        detail: `${m.steps.toLocaleString()} / ${m.stepGoal.toLocaleString()}`,
      },
      {
        label: "Sleep",
        score: Math.round(sleepScore),
        weight: 20,
        detail: `${Math.floor(m.sleep.totalMinutes / 60)}h ${m.sleep.totalMinutes % 60}m`,
      },
      {
        label: "Exertion",
        score: Math.round(exertionScore),
        weight: 15,
        detail: `${m.exerciseMinutes} active min`,
      },
      {
        label: "HRV",
        score: Math.round(hrvScore),
        weight: 15,
        detail: `${m.hrv} ms`,
      },
      {
        label: "Stress",
        score: Math.round(stressScore),
        weight: 15,
        detail: `${m.stress}/100`,
      },
      {
        label: "Focus",
        score: Math.round(phoneScore),
        weight: 10,
        detail: `${m.phoneUsageMinutes}m screen · ${m.phonePickups} pickups`,
      },
      {
        label: "SpO2",
        score: Math.round(o2Score),
        weight: 10,
        detail: `${m.bloodOxygen}%`,
      },
    ],
  };
}

export function peakLabel(score: number): string {
  if (score >= 90) return "Peak";
  if (score >= 75) return "Strong";
  if (score >= 60) return "Good";
  if (score >= 45) return "Fair";
  if (score >= 30) return "Low";
  return "Rest";
}

export function peakColor(score: number): string {
  if (score >= 90) return "#00ff88";
  if (score >= 75) return "#66ffaa";
  if (score >= 60) return "#ffdd44";
  if (score >= 45) return "#ffaa22";
  if (score >= 30) return "#ff6644";
  return "#ff3333";
}

export interface DailyMetrics {
  date: string;
  steps: number;
  stepGoal: number;
  activeCalories: number;
  restingCalories: number;
  exerciseMinutes: number;
  standHours: number;
  heartRate: {
    current: number;
    resting: number;
    max: number;
  };
  hrv: number;
  bloodOxygen: number;
  sleep: {
    totalMinutes: number;
    deepMinutes: number;
    remMinutes: number;
    lightMinutes: number;
    awakeMinutes: number;
    quality: number;
  };
  stress: number;
  phoneUsageMinutes: number;
  phonePickups: number;
  exertion: number;
  vo2Max: number;
  bodyBattery: number;
  readinessScore: number;
  updatedAt: string;
}

export interface PeakScore {
  overall: number;
  movement: number;
  recovery: number;
  focus: number;
  vitals: number;
  breakdown: {
    label: string;
    score: number;
    weight: number;
    detail: string;
  }[];
}

export interface HourlyDataPoint {
  hour: number;
  steps: number;
  heartRate: number;
  stress: number;
}

export interface DayStore {
  metrics: DailyMetrics;
  hourly: HourlyDataPoint[];
}

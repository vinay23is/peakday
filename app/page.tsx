"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Footprints, Flame, Dumbbell, Heart, Brain, Smartphone,
  Droplets, Wind, Battery, Zap, RefreshCw, Moon
} from "lucide-react";
import PeakRing from "@/components/PeakRing";
import MetricCard from "@/components/MetricCard";
import SleepBreakdown from "@/components/SleepBreakdown";
import HourlyChart from "@/components/HourlyChart";
import ScoreBreakdown from "@/components/ScoreBreakdown";
import InsightCard from "@/components/InsightCard";
import { DailyMetrics, PeakScore, HourlyDataPoint } from "@/lib/types";

interface ApiResponse {
  metrics: DailyMetrics;
  hourly: HourlyDataPoint[];
  peakScore: PeakScore;
}

function fmt(n: number) {
  return n.toLocaleString();
}

function fmtTime(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="text-xs font-semibold tracking-widest uppercase text-zinc-600 mb-3">{label}</p>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/metrics");
      const json = await res.json();
      setData(json);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 60000);
    return () => clearInterval(interval);
  }, [refresh]);

  async function seedDemo() {
    setSeeding(true);
    await fetch("/api/seed", { method: "POST" });
    await refresh();
    setSeeding(false);
  }

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-2 border-zinc-700 border-t-emerald-400 animate-spin" />
          <span className="text-zinc-500 text-sm">Loading your day...</span>
        </div>
      </div>
    );
  }

  const m = data?.metrics;
  const peak = data?.peakScore;
  const hourly = data?.hourly ?? [];
  const hasData = m && m.steps > 0;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black tracking-tight">PeakDay</h1>
            <p className="text-zinc-500 text-sm mt-0.5">{today}</p>
          </div>
          <div className="flex items-center gap-3">
            {m?.updatedAt && (
              <span className="text-xs text-zinc-600">Updated {timeAgo(m.updatedAt)}</span>
            )}
            <button
              onClick={refresh}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 transition-all"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* No data banner */}
        {!hasData && (
          <div className="mb-8 p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-white">No data yet today</p>
              <p className="text-sm text-zinc-500 mt-0.5">
                Push data from Apple Shortcuts or Helix to <span className="font-mono">POST /api/health</span>, or load demo data.
              </p>
            </div>
            <button
              onClick={seedDemo}
              disabled={seeding}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition-all disabled:opacity-50 flex-shrink-0"
            >
              {seeding ? "Loading..." : "Load demo data"}
            </button>
          </div>
        )}

        {/* Top row: Peak Score + Insights + Score breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

          {/* Peak score ring */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center gap-5">
            <PeakRing score={peak?.overall ?? 0} size={180} />
            <div className="grid grid-cols-2 gap-2 w-full">
              {[
                { label: "Movement", score: peak?.movement ?? 0 },
                { label: "Recovery", score: peak?.recovery ?? 0 },
                { label: "Focus", score: peak?.focus ?? 0 },
                { label: "Vitals", score: peak?.vitals ?? 0 },
              ].map((p) => (
                <div key={p.label} className="bg-zinc-950 rounded-xl p-3 text-center">
                  <p className="text-xs text-zinc-500">{p.label}</p>
                  <p className="text-xl font-black text-white mt-0.5">{p.score}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Insights + score breakdown stacked */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {m && peak && <InsightCard metrics={m} peak={peak} />}
            {peak && <ScoreBreakdown peak={peak} />}
          </div>
        </div>

        {/* Movement Section */}
        <div className="mb-6">
          <SectionLabel label="Movement" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MetricCard
              label="Steps"
              value={fmt(m?.steps ?? 0)}
              sub={`/ ${fmt(m?.stepGoal ?? 10000)}`}
              icon={<Footprints size={16} />}
              accent="#00ff88"
              progress={m ? (m.steps / m.stepGoal) * 100 : 0}
            />
            <MetricCard
              label="Active Cal"
              value={fmt(m?.activeCalories ?? 0)}
              sub="kcal"
              icon={<Flame size={16} />}
              accent="#ff6644"
            />
            <MetricCard
              label="Exercise"
              value={m?.exerciseMinutes ?? 0}
              sub="min"
              icon={<Dumbbell size={16} />}
              accent="#4f9eff"
              progress={m ? (m.exerciseMinutes / 60) * 100 : 0}
            />
            <MetricCard
              label="Exertion"
              value={m?.exertion ?? 0}
              sub="/ 100"
              icon={<Wind size={16} />}
              accent="#10b981"
              progress={m?.exertion}
            />
          </div>
        </div>

        {/* Recovery Section */}
        <div className="mb-6">
          <SectionLabel label="Recovery" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MetricCard
              label="HRV"
              value={m?.hrv ?? 0}
              sub="ms"
              icon={<Zap size={16} />}
              accent="#a855f7"
            />
            <MetricCard
              label="Resting HR"
              value={m?.heartRate.resting ?? 0}
              sub="bpm"
              icon={<Heart size={16} />}
              accent="#ff4f8b"
            />
            <MetricCard
              label="Body Battery"
              value={m?.bodyBattery ?? 0}
              sub="/ 100"
              icon={<Battery size={16} />}
              accent="#22d3ee"
              progress={m?.bodyBattery}
            />
            <MetricCard
              label="Readiness"
              value={m?.readinessScore ?? 0}
              sub="/ 100"
              icon={<Zap size={16} />}
              accent="#84cc16"
              progress={m?.readinessScore}
            />
          </div>
        </div>

        {/* Focus & Wellbeing Section */}
        <div className="mb-6">
          <SectionLabel label="Focus & Wellbeing" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MetricCard
              label="Stress"
              value={m?.stress ?? 0}
              sub="/ 100"
              icon={<Brain size={16} />}
              accent="#f59e0b"
              progress={m?.stress}
            />
            <MetricCard
              label="Phone Time"
              value={fmtTime(m?.phoneUsageMinutes ?? 0)}
              sub="today"
              icon={<Smartphone size={16} />}
              accent="#f97316"
            />
            <MetricCard
              label="Pickups"
              value={m?.phonePickups ?? 0}
              sub="times"
              icon={<Smartphone size={16} />}
              accent="#fb923c"
            />
            <MetricCard
              label="SpO2"
              value={`${m?.bloodOxygen ?? 0}%`}
              icon={<Droplets size={16} />}
              accent="#38bdf8"
            />
          </div>
        </div>

        {/* Vitals row */}
        <div className="mb-6">
          <SectionLabel label="Vitals" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <MetricCard
              label="Heart Rate"
              value={m?.heartRate.current ?? 0}
              sub="bpm now"
              icon={<Heart size={16} />}
              accent="#ff4f8b"
            />
            <MetricCard
              label="VO2 Max"
              value={m?.vo2Max ?? 0}
              icon={<Wind size={16} />}
              accent="#6366f1"
            />
            <MetricCard
              label="Sleep"
              value={fmtTime(m?.sleep.totalMinutes ?? 0)}
              sub={`Quality ${m?.sleep.quality ?? 0}%`}
              icon={<Moon size={16} />}
              accent="#7c3aed"
            />
          </div>
        </div>

        {/* Sleep breakdown */}
        {m && <SleepBreakdown sleep={m.sleep} />}

        {/* Hourly charts */}
        {hourly.length > 0 && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <HourlyChart data={hourly} metric="steps" color="#00ff88" label="Steps" />
            <HourlyChart data={hourly} metric="heartRate" color="#ff4f8b" label="Heart Rate" />
            <HourlyChart data={hourly} metric="stress" color="#f59e0b" label="Stress" />
          </div>
        )}

        {/* API footer */}
        <div className="mt-8 p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-600">
          <span className="font-mono">POST /api/health</span>
          {" · "}
          Push data from <strong className="text-zinc-500">Apple Watch</strong> via Shortcuts or <strong className="text-zinc-500">Helix</strong> via JSON body with any metric fields.
          {" "}
          Set <span className="font-mono">PEAKDAY_API_KEY</span> env var to secure the endpoint.
        </div>
      </div>
    </div>
  );
}

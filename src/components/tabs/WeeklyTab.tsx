"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface StatEntry {
  date: string;
  count: number;
  totalMinutes: number;
  compulsiveCount: number;
  deliberateCount: number;
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

function toDateString(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyTab() {
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [stats, setStats] = useState<StatEntry[]>([]);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const fetchStats = useCallback(async () => {
    const from = new Date(weekStart).toISOString();
    const to = new Date(weekStart.getTime() + 7 * 86400000).toISOString();
    const res = await fetch(`/api/stats?period=daily&from=${from}&to=${to}`);
    setStats(await res.json());
  }, [weekStart]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };

  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  // Build chart data for each day of the week
  const chartData = DAY_LABELS.map((label, i) => {
    const dayDate = new Date(weekStart);
    dayDate.setDate(dayDate.getDate() + i);
    const dateStr = toDateString(dayDate);
    const stat = stats.find((s) => s.date === dateStr);
    return {
      day: label,
      count: stat?.count || 0,
      minutes: stat?.totalMinutes || 0,
      compulsive: stat?.compulsiveCount || 0,
      deliberate: stat?.deliberateCount || 0,
    };
  });

  const totalCount = chartData.reduce((s, d) => s + d.count, 0);
  const totalMinutes = chartData.reduce((s, d) => s + d.minutes, 0);
  const totalCompulsive = chartData.reduce((s, d) => s + d.compulsive, 0);
  const compulsivePct =
    totalCount > 0 ? Math.round((totalCompulsive / totalCount) * 100) : 0;
  const avgPerDay = totalCount > 0 ? (totalCount / 7).toFixed(1) : "0";

  return (
    <div className="p-4 space-y-4">
      {/* Week navigation */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-3 shadow-sm border border-lavender-light/50">
        <button
          onClick={prevWeek}
          className="w-10 h-10 rounded-xl bg-lavender-light text-lavender-dark font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
        >
          &lt;
        </button>
        <p className="text-sm font-bold text-text">
          {formatShortDate(weekStart)} – {formatShortDate(weekEnd)}
        </p>
        <button
          onClick={nextWeek}
          className="w-10 h-10 rounded-xl bg-lavender-light text-lavender-dark font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
        >
          &gt;
        </button>
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-rose-light/50">
        <p className="text-xs font-semibold text-text-muted mb-3">
          Entries per day
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart
            data={chartData}
            margin={{ top: 0, right: 0, bottom: 0, left: -20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD3EE" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#7B7394" }} />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#7B7394" }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #DDD3EE",
                fontSize: 12,
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={
                ((value: any, name: any) => [
                  value ?? 0,
                  name === "count" ? "entries" : name,
                ]) as any
              }
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={i % 2 === 0 ? "#C3B1E1" : "#F2B5D4"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-rose-light/50 text-center">
          <p className="text-3xl font-extrabold text-lavender-dark">
            {totalCount}
          </p>
          <p className="text-xs font-semibold text-text-muted mt-1">
            total entries
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-rose-light/50 text-center">
          <p className="text-3xl font-extrabold text-rose-dark">
            {totalMinutes}
          </p>
          <p className="text-xs font-semibold text-text-muted mt-1">
            total minutes
          </p>
        </div>
        <div className="bg-peach-light rounded-2xl p-4 shadow-sm text-center">
          <p className="text-3xl font-extrabold text-peach-dark">
            {compulsivePct}%
          </p>
          <p className="text-xs font-semibold text-peach-dark mt-1">
            compulsive
          </p>
        </div>
        <div className="bg-sky-light rounded-2xl p-4 shadow-sm text-center">
          <p className="text-3xl font-extrabold text-sky-dark">{avgPerDay}</p>
          <p className="text-xs font-semibold text-sky-dark mt-1">avg / day</p>
        </div>
      </div>
    </div>
  );
}

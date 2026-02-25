"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface StatEntry {
  date: string;
  count: number;
  totalMinutes: number;
  compulsiveCount: number;
  deliberateCount: number;
}

const RANGES = [
  { label: "4W", days: 28 },
  { label: "3M", days: 90 },
  { label: "6M", days: 180 },
  { label: "All", days: 0 },
] as const;

type Period = "daily" | "weekly";

function formatLabel(dateStr: string, period: Period): string {
  const d = new Date(dateStr + "T00:00:00");
  if (period === "weekly") {
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function TrendsTab() {
  const [period, setPeriod] = useState<Period>("daily");
  const [rangeIdx, setRangeIdx] = useState(0);
  const [stats, setStats] = useState<StatEntry[]>([]);

  const range = RANGES[rangeIdx];

  const fetchStats = useCallback(async () => {
    const params = new URLSearchParams({ period });
    if (range.days > 0) {
      const from = new Date();
      from.setDate(from.getDate() - range.days);
      from.setHours(0, 0, 0, 0);
      params.set("from", from.toISOString());
    }
    const res = await fetch(`/api/stats?${params}`);
    setStats(await res.json());
  }, [period, range.days]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const chartData = stats.map((s) => ({
    label: formatLabel(s.date, period),
    date: s.date,
    count: s.count,
    minutes: s.totalMinutes,
  }));

  return (
    <div className="p-4 space-y-4">
      {/* Period toggle */}
      <div className="flex rounded-xl overflow-hidden border border-lavender-light">
        {(["daily", "weekly"] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 py-2.5 text-sm font-bold transition-colors capitalize ${
              period === p
                ? "bg-lavender text-white"
                : "bg-white text-text-muted"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Range selector */}
      <div className="flex gap-2">
        {RANGES.map((r, i) => (
          <button
            key={r.label}
            onClick={() => setRangeIdx(i)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${
              rangeIdx === i
                ? "bg-rose text-white"
                : "bg-white text-text-muted border border-cream-dark"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Count trend line */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-rose-light/50">
        <p className="text-xs font-semibold text-text-muted mb-3">
          Entries over time
        </p>
        {chartData.length === 0 ? (
          <p className="text-center text-text-muted text-sm py-8">
            No data for this range
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#DDD3EE" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#7B7394" }}
                interval="preserveStartEnd"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 10, fill: "#7B7394" }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #DDD3EE",
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="count"
                name="Entries"
                stroke="#C3B1E1"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#C3B1E1" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Minutes trend line */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-lavender-light/50">
        <p className="text-xs font-semibold text-text-muted mb-3">
          Minutes over time
        </p>
        {chartData.length === 0 ? (
          <p className="text-center text-text-muted text-sm py-8">
            No data for this range
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#DDD3EE" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#7B7394" }}
                interval="preserveStartEnd"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 10, fill: "#7B7394" }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #DDD3EE",
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="minutes"
                name="Minutes"
                stroke="#F2B5D4"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#F2B5D4" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

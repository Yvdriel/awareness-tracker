"use client";

import { forwardRef } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LabelList,
  ResponsiveContainer,
} from "recharts";
import type { StatEntry, WeekSummary } from "@/lib/export";

export interface ExportSheetProps {
  title: string;
  generatedAt: Date;
  showComparison: boolean;
  showEntriesTrend: boolean;
  showMinutesTrend: boolean;
  thisWeek: WeekSummary | null;
  lastWeek: WeekSummary | null;
  trend: StatEntry[];
  rangeMonths: number;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function fmtWeekRange(start: Date): string {
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const sameMonth = start.getMonth() === end.getMonth();
  const s = start.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  const e = sameMonth
    ? end.getDate().toString()
    : end.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return `${s} – ${e}`;
}

function fmtMinutes(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function delta(curr: number, prev: number) {
  const diff = curr - prev;
  const pct = prev === 0 ? (curr === 0 ? 0 : 100) : (diff / prev) * 100;
  return { diff, pct };
}

function DeltaPill({
  diff,
  pct,
  unit,
  lowerIsBetter = true,
}: {
  diff: number;
  pct: number;
  unit: string;
  lowerIsBetter?: boolean;
}) {
  const isDown = diff < 0;
  const isUp = diff > 0;
  const good = lowerIsBetter ? isDown : isUp;
  const bad = lowerIsBetter ? isUp : isDown;
  const bg = good
    ? "#DCFCE7"
    : bad
      ? "#FEE2E2"
      : "#F1F5F9";
  const fg = good ? "#15803D" : bad ? "#B91C1C" : "#475569";
  const arrow = diff === 0 ? "→" : diff > 0 ? "▲" : "▼";
  const sign = diff > 0 ? "+" : "";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        background: bg,
        color: fg,
        fontSize: 14,
        fontWeight: 700,
      }}
    >
      <span>{arrow}</span>
      <span>
        {sign}
        {Math.abs(diff) === diff ? diff : `${diff}`} {unit}
      </span>
      <span style={{ opacity: 0.7 }}>
        ({sign}
        {pct.toFixed(0)}%)
      </span>
    </span>
  );
}

function ComparisonBlock({
  thisWeek,
  lastWeek,
}: {
  thisWeek: WeekSummary;
  lastWeek: WeekSummary;
}) {
  const dMin = delta(thisWeek.totalMinutes, lastWeek.totalMinutes);
  const dCount = delta(thisWeek.count, lastWeek.count);
  const dComp = delta(thisWeek.compulsiveCount, lastWeek.compulsiveCount);

  const cellStyle: React.CSSProperties = {
    background: "#ffffff",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 20,
  };
  const labelStyle: React.CSSProperties = {
    fontSize: 13,
    fontWeight: 700,
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  };
  const valStyle: React.CSSProperties = {
    fontSize: 36,
    fontWeight: 800,
    color: "#1F2937",
    marginTop: 6,
    lineHeight: 1.1,
  };
  const subStyle: React.CSSProperties = {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  };

  return (
    <div>
      <h2
        style={{
          fontSize: 22,
          fontWeight: 800,
          color: "#1F2937",
          marginBottom: 4,
        }}
      >
        Week comparison
      </h2>
      <p style={{ fontSize: 14, color: "#6B7280", marginBottom: 16 }}>
        This week ({fmtWeekRange(thisWeek.weekStart)}) vs last week (
        {fmtWeekRange(lastWeek.weekStart)})
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
        }}
      >
        <div style={cellStyle}>
          <div style={labelStyle}>Total time</div>
          <div style={valStyle}>{fmtMinutes(thisWeek.totalMinutes)}</div>
          <div style={subStyle}>
            last week: {fmtMinutes(lastWeek.totalMinutes)}
          </div>
          <div style={{ marginTop: 12 }}>
            <DeltaPill diff={dMin.diff} pct={dMin.pct} unit="min" />
          </div>
        </div>
        <div style={cellStyle}>
          <div style={labelStyle}>Total entries</div>
          <div style={valStyle}>{thisWeek.count}</div>
          <div style={subStyle}>last week: {lastWeek.count}</div>
          <div style={{ marginTop: 12 }}>
            <DeltaPill diff={dCount.diff} pct={dCount.pct} unit="entries" />
          </div>
        </div>
        <div style={cellStyle}>
          <div style={labelStyle}>Compulsive</div>
          <div style={valStyle}>{thisWeek.compulsiveCount}</div>
          <div style={subStyle}>last week: {lastWeek.compulsiveCount}</div>
          <div style={{ marginTop: 12 }}>
            <DeltaPill diff={dComp.diff} pct={dComp.pct} unit="entries" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TrendBlock({
  title,
  data,
  dataKey,
  color,
  unit,
}: {
  title: string;
  data: { label: string; count: number; minutes: number }[];
  dataKey: "count" | "minutes";
  color: string;
  unit: string;
}) {
  return (
    <div>
      <h2
        style={{
          fontSize: 22,
          fontWeight: 800,
          color: "#1F2937",
          marginBottom: 16,
        }}
      >
        {title}
      </h2>
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #E5E7EB",
          borderRadius: 16,
          padding: 20,
          width: "100%",
          height: 320,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 24, right: 24, bottom: 28, left: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 13, fill: "#374151" }}
              interval="preserveStartEnd"
              label={{
                value: "Week of",
                position: "insideBottom",
                offset: -16,
                fontSize: 13,
                fill: "#6B7280",
              }}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 13, fill: "#374151" }}
              label={{
                value: unit,
                angle: -90,
                position: "insideLeft",
                fontSize: 13,
                fill: "#6B7280",
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 14, paddingTop: 4 }}
              verticalAlign="top"
            />
            <Line
              type="monotone"
              dataKey={dataKey}
              name={title}
              stroke={color}
              strokeWidth={3}
              dot={{ r: 4, fill: color }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey={dataKey}
                position="top"
                style={{ fontSize: 12, fill: "#1F2937", fontWeight: 600 }}
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const ExportSheet = forwardRef<HTMLDivElement, ExportSheetProps>(
  function ExportSheet(props, ref) {
    const {
      title,
      generatedAt,
      showComparison,
      showEntriesTrend,
      showMinutesTrend,
      thisWeek,
      lastWeek,
      trend,
      rangeMonths,
    } = props;

    const trendData = trend.map((s) => {
      const d = new Date(s.date + "T00:00:00");
      return {
        label: d.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        count: s.count,
        minutes: s.totalMinutes,
      };
    });

    const rangeLabel =
      rangeMonths === 1
        ? "last month"
        : rangeMonths === 6
          ? "last 6 months"
          : `last ${rangeMonths} months`;

    return (
      <div
        ref={ref}
        style={{
          width: 1000,
          background: "#ffffff",
          padding: 40,
          fontFamily:
            "Nunito, ui-sans-serif, system-ui, -apple-system, sans-serif",
          color: "#1F2937",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            paddingBottom: 16,
            borderBottom: "2px solid #E5E7EB",
            marginBottom: 28,
          }}
        >
          <h1
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: "#5B4F7A",
              margin: 0,
            }}
          >
            {title || "Awareness Tracker — Usage Report"}
          </h1>
          <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>
            Generated {fmtDate(generatedAt)}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {showComparison && thisWeek && lastWeek && (
            <ComparisonBlock thisWeek={thisWeek} lastWeek={lastWeek} />
          )}

          {showEntriesTrend && (
            <TrendBlock
              title={`Weekly entries — ${rangeLabel}`}
              data={trendData}
              dataKey="count"
              color="#C3B1E1"
              unit="entries"
            />
          )}

          {showMinutesTrend && (
            <TrendBlock
              title={`Weekly total time — ${rangeLabel}`}
              data={trendData}
              dataKey="minutes"
              color="#F2B5D4"
              unit="minutes"
            />
          )}
        </div>
      </div>
    );
  },
);

export default ExportSheet;

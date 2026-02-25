"use client";

import { useState, useEffect, useCallback } from "react";

interface Entry {
  id: number;
  occurredAt: string;
  durationMinutes: number;
  isCompulsive: boolean;
}

function toDateString(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function DailyTab() {
  const [selectedDate, setSelectedDate] = useState(() =>
    toDateString(new Date()),
  );
  const [entries, setEntries] = useState<Entry[]>([]);

  const fetchEntries = useCallback(async () => {
    const from = new Date(selectedDate + "T00:00:00").toISOString();
    const to = new Date(selectedDate + "T23:59:59.999").toISOString();
    const res = await fetch(`/api/entries?from=${from}&to=${to}`);
    setEntries(await res.json());
  }, [selectedDate]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const prevDay = () => {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() - 1);
    setSelectedDate(toDateString(d));
  };

  const nextDay = () => {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() + 1);
    setSelectedDate(toDateString(d));
  };

  const totalCount = entries.length;
  const totalMinutes = entries.reduce((s, e) => s + e.durationMinutes, 0);
  const compulsiveCount = entries.filter((e) => e.isCompulsive).length;
  const deliberateCount = totalCount - compulsiveCount;

  return (
    <div className="p-4 space-y-4">
      {/* Date navigation */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-3 shadow-sm border border-lavender-light/50">
        <button
          onClick={prevDay}
          className="w-10 h-10 rounded-xl bg-lavender-light text-lavender-dark font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
        >
          &lt;
        </button>
        <div className="text-center">
          <p className="text-sm font-bold text-text">
            {formatDate(selectedDate)}
          </p>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs text-text-muted mt-0.5 bg-transparent text-center"
          />
        </div>
        <button
          onClick={nextDay}
          className="w-10 h-10 rounded-xl bg-lavender-light text-lavender-dark font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
        >
          &gt;
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-rose-light/50 text-center">
          <p className="text-3xl font-extrabold text-lavender-dark">
            {totalCount}
          </p>
          <p className="text-xs font-semibold text-text-muted mt-1">entries</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-rose-light/50 text-center">
          <p className="text-3xl font-extrabold text-rose-dark">
            {totalMinutes}
          </p>
          <p className="text-xs font-semibold text-text-muted mt-1">minutes</p>
        </div>
        <div className="bg-peach-light rounded-2xl p-4 shadow-sm text-center">
          <p className="text-3xl font-extrabold text-peach-dark">
            {compulsiveCount}
          </p>
          <p className="text-xs font-semibold text-peach-dark mt-1">
            compulsive
          </p>
        </div>
        <div className="bg-sky-light rounded-2xl p-4 shadow-sm text-center">
          <p className="text-3xl font-extrabold text-sky-dark">
            {deliberateCount}
          </p>
          <p className="text-xs font-semibold text-sky-dark mt-1">deliberate</p>
        </div>
      </div>

      {/* Entry list */}
      {entries.length === 0 ? (
        <p className="text-center text-text-muted text-sm py-8">
          No entries for this day
        </p>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => {
            const time = new Date(entry.occurredAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <div
                key={entry.id}
                className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-cream-dark/50"
              >
                <span
                  className={`text-xs font-bold px-2 py-1 rounded-lg ${
                    entry.isCompulsive
                      ? "bg-peach-light text-peach-dark"
                      : "bg-sky-light text-sky-dark"
                  }`}
                >
                  {entry.isCompulsive ? "C" : "D"}
                </span>
                <span className="text-sm font-bold text-text">{time}</span>
                <span className="text-xs text-text-muted">
                  {entry.durationMinutes} min
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";

interface Entry {
  id: number;
  occurredAt: string;
  durationMinutes: number;
  isCompulsive: boolean;
  createdAt: string;
}

function toLocalDatetimeString(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function todayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { from: start.toISOString(), to: end.toISOString() };
}

export default function LogTab() {
  const [occurredAt, setOccurredAt] = useState(() =>
    toLocalDatetimeString(new Date()),
  );
  const [duration, setDuration] = useState(5);
  const [isCompulsive, setIsCompulsive] = useState(true);
  const [todayEntries, setTodayEntries] = useState<Entry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchToday = useCallback(async () => {
    const { from, to } = todayRange();
    const res = await fetch(`/api/entries?from=${from}&to=${to}`);
    const data = await res.json();
    setTodayEntries(data);
  }, []);

  useEffect(() => {
    fetchToday();
  }, [fetchToday]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occurredAt: new Date(occurredAt).toISOString(),
          durationMinutes: duration,
          isCompulsive,
        }),
      });
      setOccurredAt(toLocalDatetimeString(new Date()));
      setDuration(5);
      await fetchToday();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/entries/${id}`, { method: "DELETE" });
    await fetchToday();
  };

  const todayTotal = todayEntries.length;
  const todayMinutes = todayEntries.reduce(
    (sum, e) => sum + e.durationMinutes,
    0,
  );

  return (
    <div className="p-4 space-y-5">
      {/* Today summary */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-rose-light/50">
        <p className="text-sm text-text-muted font-semibold">Today</p>
        <div className="flex gap-4 mt-1">
          <span className="text-2xl font-extrabold text-lavender-dark">
            {todayTotal}{" "}
            <span className="text-sm font-semibold text-text-muted">
              entries
            </span>
          </span>
          <span className="text-2xl font-extrabold text-rose-dark">
            {todayMinutes}{" "}
            <span className="text-sm font-semibold text-text-muted">min</span>
          </span>
        </div>
      </div>

      {/* Log form */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-lavender-light/50 space-y-4">
        <h2 className="text-base font-bold text-lavender-dark">New Entry</h2>

        {/* Date+time */}
        <div>
          <label className="block text-sm font-semibold text-text-light mb-1">
            When
          </label>
          <input
            type="datetime-local"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-lavender-light bg-cream text-text font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-lavender"
          />
        </div>

        {/* Duration stepper */}
        <div className="w-fit text-center m-auto">
          <label className="block text-sm font-semibold text-text-light mb-1">
            Duration (minutes)
          </label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDuration(Math.max(1, duration - 5))}
              className="w-11 h-11 rounded-xl bg-rose-light text-rose-dark font-bold text-xl flex items-center justify-center active:scale-95 transition-transform"
            >
              -
            </button>
            <input
              type="number"
              value={duration}
              onChange={(e) =>
                setDuration(Math.max(1, parseInt(e.target.value) || 1))
              }
              className="w-20 text-center px-2 py-2.5 rounded-xl border border-lavender-light bg-cream text-text font-bold text-lg focus:outline-none focus:ring-2 focus:ring-lavender"
            />
            <button
              onClick={() => setDuration(duration + 5)}
              className="w-11 h-11 rounded-xl bg-mint-light text-mint-dark font-bold text-xl flex items-center justify-center active:scale-95 transition-transform"
            >
              +
            </button>
          </div>
        </div>

        {/* Compulsive / Deliberate toggle */}
        <div>
          <label className="block text-sm font-semibold text-text-light mb-1">
            Type
          </label>
          <div className="flex rounded-xl overflow-hidden border border-lavender-light">
            <button
              onClick={() => setIsCompulsive(true)}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                isCompulsive
                  ? "bg-peach text-peach-dark"
                  : "bg-white text-text-muted"
              }`}
            >
              Compulsive
            </button>
            <button
              onClick={() => setIsCompulsive(false)}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                !isCompulsive
                  ? "bg-sky text-sky-dark"
                  : "bg-white text-text-muted"
              }`}
            >
              Deliberate
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full py-3 rounded-xl bg-lavender text-white font-bold text-base shadow-sm active:scale-[0.98] transition-transform disabled:opacity-50"
        >
          {isSubmitting ? "Logging..." : "Log Entry"}
        </button>
      </div>

      {/* Today's entries */}
      {todayEntries.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-text-muted px-1">
            Today&apos;s entries
          </h3>
          {todayEntries.map((entry) => {
            const time = new Date(entry.occurredAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <div
                key={entry.id}
                className="bg-white rounded-xl p-3 flex items-center justify-between shadow-sm border border-cream-dark/50"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-lg ${
                      entry.isCompulsive
                        ? "bg-peach-light text-peach-dark"
                        : "bg-sky-light text-sky-dark"
                    }`}
                  >
                    {entry.isCompulsive ? "C" : "D"}
                  </span>
                  <div>
                    <span className="text-sm font-bold text-text">{time}</span>
                    <span className="text-xs text-text-muted ml-2">
                      {entry.durationMinutes} min
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="text-danger text-sm font-bold px-2 py-1 rounded-lg hover:bg-danger-light/50 transition-colors"
                >
                  x
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

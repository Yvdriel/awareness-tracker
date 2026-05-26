"use client";

import { useEffect, useRef, useState } from "react";
import ExportSheet from "./ExportSheet";
import {
  downloadDataUrl,
  fetchWeekSummary,
  fetchWeeklyTrend,
  fillTrendGaps,
  isoMonday,
  nodeToPdf,
  nodeToPng,
  type StatEntry,
  type WeekSummary,
} from "@/lib/export";

type Format = "png" | "pdf";

const RANGE_OPTIONS: { label: string; months: number }[] = [
  { label: "1M", months: 1 },
  { label: "3M", months: 3 },
  { label: "6M", months: 6 },
];

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ExportDialog({ open, onClose }: ExportDialogProps) {
  const [title, setTitle] = useState("Awareness Tracker — Usage Report");
  const [showComparison, setShowComparison] = useState(true);
  const [showEntriesTrend, setShowEntriesTrend] = useState(true);
  const [showMinutesTrend, setShowMinutesTrend] = useState(true);
  const [rangeMonths, setRangeMonths] = useState(3);
  const [format, setFormat] = useState<Format>("png");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [thisWeek, setThisWeek] = useState<WeekSummary | null>(null);
  const [lastWeek, setLastWeek] = useState<WeekSummary | null>(null);
  const [trend, setTrend] = useState<StatEntry[]>([]);
  const [rendered, setRendered] = useState(false);

  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setRendered(false);
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const sectionCount =
    Number(showComparison) + Number(showEntriesTrend) + Number(showMinutesTrend);

  const handleExport = async () => {
    if (sectionCount === 0) {
      setError("Pick at least one section to include.");
      return;
    }
    setBusy(true);
    setError(null);

    try {
      const today = new Date();
      const thisMonday = isoMonday(today);
      const lastMonday = new Date(thisMonday);
      lastMonday.setDate(lastMonday.getDate() - 7);

      const [tw, lw, rawTrend] = await Promise.all([
        showComparison
          ? fetchWeekSummary(thisMonday)
          : Promise.resolve(null),
        showComparison
          ? fetchWeekSummary(lastMonday)
          : Promise.resolve(null),
        showEntriesTrend || showMinutesTrend
          ? fetchWeeklyTrend(rangeMonths)
          : Promise.resolve([]),
      ]);

      setThisWeek(tw);
      setLastWeek(lw);
      setTrend(
        showEntriesTrend || showMinutesTrend
          ? fillTrendGaps(rawTrend, rangeMonths)
          : [],
      );
      setRendered(true);

      // Wait two frames so Recharts has time to lay out before snapshotting.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => setTimeout(r, 250));

      const node = sheetRef.current;
      if (!node) throw new Error("Export sheet not mounted");

      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      if (format === "png") {
        const dataUrl = await nodeToPng(node);
        downloadDataUrl(dataUrl, `awareness-tracker-${stamp}.png`);
      } else {
        await nodeToPdf(node, `awareness-tracker-${stamp}.pdf`);
      }

      setBusy(false);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed");
      setBusy(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        onClick={busy ? undefined : onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-dialog-title"
          className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-lavender-light/50 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-5 border-b border-rose-light/50">
            <h2
              id="export-dialog-title"
              className="text-lg font-extrabold text-lavender-dark"
            >
              Export usage report
            </h2>
            <p className="text-xs text-text-muted mt-1">
              Pick what to include and download as PNG or PDF.
            </p>
          </div>

          <div className="p-5 space-y-5">
            <div>
              <label className="text-xs font-bold text-text-muted uppercase tracking-wide">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 w-full px-3 py-2.5 rounded-xl border border-lavender-light bg-white text-sm focus:outline-none focus:border-lavender"
              />
            </div>

            <div>
              <p className="text-xs font-bold text-text-muted uppercase tracking-wide mb-2">
                Include
              </p>
              <div className="space-y-2">
                <Toggle
                  label="This week vs last week (with deltas)"
                  checked={showComparison}
                  onChange={setShowComparison}
                />
                <Toggle
                  label="Weekly entries trendline"
                  checked={showEntriesTrend}
                  onChange={setShowEntriesTrend}
                />
                <Toggle
                  label="Weekly total time trendline"
                  checked={showMinutesTrend}
                  onChange={setShowMinutesTrend}
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-text-muted uppercase tracking-wide mb-2">
                Trendline range
              </p>
              <div className="flex gap-2">
                {RANGE_OPTIONS.map((r) => (
                  <button
                    key={r.label}
                    onClick={() => setRangeMonths(r.months)}
                    disabled={!showEntriesTrend && !showMinutesTrend}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-40 ${
                      rangeMonths === r.months
                        ? "bg-rose text-white"
                        : "bg-white text-text-muted border border-cream-dark"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-text-muted uppercase tracking-wide mb-2">
                Format
              </p>
              <div className="flex rounded-xl overflow-hidden border border-lavender-light">
                {(["png", "pdf"] as Format[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={`flex-1 py-2.5 text-sm font-bold uppercase transition-colors ${
                      format === f
                        ? "bg-lavender text-white"
                        : "bg-white text-text-muted"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-sm font-semibold text-rose-dark bg-rose-light/40 rounded-xl px-3 py-2">
                {error}
              </p>
            )}
          </div>

          <div className="p-5 border-t border-rose-light/50 flex gap-3">
            <button
              onClick={onClose}
              disabled={busy}
              className="flex-1 py-2.5 rounded-xl bg-white border border-cream-dark text-text-muted font-bold text-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={busy}
              className="flex-1 py-2.5 rounded-xl bg-lavender text-white font-bold text-sm disabled:opacity-50"
            >
              {busy ? "Generating…" : "Export"}
            </button>
          </div>
        </div>
      </div>

      {/* Off-screen render target for snapshotting */}
      {rendered && (
        <div
          style={{
            position: "fixed",
            left: -100000,
            top: 0,
            pointerEvents: "none",
          }}
          aria-hidden
        >
          <ExportSheet
            ref={sheetRef}
            title={title}
            generatedAt={new Date()}
            showComparison={showComparison}
            showEntriesTrend={showEntriesTrend}
            showMinutesTrend={showMinutesTrend}
            thisWeek={thisWeek}
            lastWeek={lastWeek}
            trend={trend}
            rangeMonths={rangeMonths}
          />
        </div>
      )}
    </>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
        checked
          ? "bg-lavender-light border-lavender text-lavender-dark"
          : "bg-white border-cream-dark text-text-muted"
      }`}
    >
      <span className="text-left">{label}</span>
      <span
        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center text-xs ${
          checked
            ? "bg-lavender border-lavender text-white"
            : "border-cream-dark"
        }`}
      >
        {checked ? "✓" : ""}
      </span>
    </button>
  );
}

import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

export interface StatEntry {
  date: string;
  count: number;
  totalMinutes: number;
  compulsiveCount: number;
  deliberateCount: number;
}

export interface WeekSummary {
  weekStart: Date;
  count: number;
  totalMinutes: number;
  compulsiveCount: number;
  deliberateCount: number;
}

export function isoMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

function isoMondayUTC(date: Date): Date {
  const d = new Date(date);
  const day = d.getUTCDay();
  d.setUTCDate(d.getUTCDate() - (day === 0 ? 6 : day - 1));
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export async function fetchWeekSummary(weekStart: Date): Promise<WeekSummary> {
  const from = weekStart.toISOString();
  const to = addDays(weekStart, 7).toISOString();
  const res = await fetch(`/api/stats?period=daily&from=${from}&to=${to}`);
  const days: StatEntry[] = await res.json();
  const summary: WeekSummary = {
    weekStart,
    count: 0,
    totalMinutes: 0,
    compulsiveCount: 0,
    deliberateCount: 0,
  };
  for (const d of days) {
    summary.count += d.count;
    summary.totalMinutes += d.totalMinutes;
    summary.compulsiveCount += d.compulsiveCount;
    summary.deliberateCount += d.deliberateCount;
  }
  return summary;
}

export async function fetchWeeklyTrend(
  rangeMonths: number,
): Promise<StatEntry[]> {
  const from = new Date();
  from.setMonth(from.getMonth() - rangeMonths);
  from.setHours(0, 0, 0, 0);
  const res = await fetch(
    `/api/stats?period=weekly&from=${from.toISOString()}`,
  );
  const stats: StatEntry[] = await res.json();
  return stats.sort((a, b) => a.date.localeCompare(b.date));
}

export function fillTrendGaps(
  stats: StatEntry[],
  rangeMonths: number,
): StatEntry[] {
  const end = isoMondayUTC(new Date());
  const startSeed = new Date();
  startSeed.setUTCMonth(startSeed.getUTCMonth() - rangeMonths);
  const start = isoMondayUTC(startSeed);

  const byDate = new Map(stats.map((s) => [s.date, s]));
  const result: StatEntry[] = [];
  for (
    let d = new Date(start);
    d <= end;
    d.setUTCDate(d.getUTCDate() + 7)
  ) {
    const key = d.toISOString().split("T")[0];
    result.push(
      byDate.get(key) ?? {
        date: key,
        count: 0,
        totalMinutes: 0,
        compulsiveCount: 0,
        deliberateCount: 0,
      },
    );
  }
  return result;
}

export async function nodeToPng(node: HTMLElement): Promise<string> {
  return toPng(node, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
  });
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function nodeToPdf(
  node: HTMLElement,
  filename: string,
): Promise<void> {
  const dataUrl = await nodeToPng(node);
  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to load export image"));
  });

  const pageWidth = 297;
  const pageHeight = 210;
  const margin = 8;
  const maxW = pageWidth - margin * 2;
  const maxH = pageHeight - margin * 2;
  const ratio = img.width / img.height;
  let w = maxW;
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  const x = (pageWidth - w) / 2;
  const y = (pageHeight - h) / 2;

  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  pdf.addImage(dataUrl, "PNG", x, y, w, h);
  pdf.save(filename);
}

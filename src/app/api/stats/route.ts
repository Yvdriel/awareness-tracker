import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const period = searchParams.get("period") || "daily";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const where: Record<string, unknown> = {};
  if (from || to) {
    where.occurredAt = {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(to) } : {}),
    };
  }

  const entries = await prisma.entry.findMany({
    where,
    orderBy: { occurredAt: "asc" },
  });

  // Group entries by period
  const grouped = new Map<
    string,
    {
      count: number;
      totalMinutes: number;
      compulsiveCount: number;
      deliberateCount: number;
    }
  >();

  for (const entry of entries) {
    const date = new Date(entry.occurredAt);
    let key: string;

    if (period === "weekly") {
      // Get Monday of the week
      const day = date.getDay();
      const monday = new Date(date);
      monday.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
      key = monday.toISOString().split("T")[0];
    } else {
      key = date.toISOString().split("T")[0];
    }

    const existing = grouped.get(key) || {
      count: 0,
      totalMinutes: 0,
      compulsiveCount: 0,
      deliberateCount: 0,
    };

    existing.count++;
    existing.totalMinutes += entry.durationMinutes;
    if (entry.isCompulsive) {
      existing.compulsiveCount++;
    } else {
      existing.deliberateCount++;
    }

    grouped.set(key, existing);
  }

  const stats = Array.from(grouped.entries()).map(([date, data]) => ({
    date,
    ...data,
  }));

  return NextResponse.json(stats);
}

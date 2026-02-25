import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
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
    orderBy: { occurredAt: "desc" },
  });

  return NextResponse.json(entries);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const entry = await prisma.entry.create({
    data: {
      occurredAt: new Date(body.occurredAt),
      durationMinutes: body.durationMinutes,
      isCompulsive: body.isCompulsive,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}

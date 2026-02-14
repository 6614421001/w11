// src/app/api/tag/search/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (!q) return NextResponse.json({ error: "q is required" }, { status: 400 });

  const items = await prisma.tag.findMany({
    where: { tag_name: { contains: q } },
    orderBy: { id: "desc" },
  });

  return NextResponse.json(items);
}

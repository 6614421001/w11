// src/app/api/tag/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

// GET /api/tag            -> list ทั้งหมด
// GET /api/tag?q=next      -> ค้นหาแบบ contains
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  const items = await prisma.tag.findMany({
    where: q ? { tag_name: { contains: q } } : undefined,
    orderBy: { id: "desc" },
  });

  return NextResponse.json(items);
}

// POST /api/tag { tag_name }
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tag_name = String(body?.tag_name ?? "").trim();

    if (!tag_name) {
      return NextResponse.json(
        { error: "tag_name is required" },
        { status: 400 }
      );
    }

    const created = await prisma.tag.create({
      data: { tag_name },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    // กัน tag_name ซ้ำ (เพราะ @@unique)
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "tag_name already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}

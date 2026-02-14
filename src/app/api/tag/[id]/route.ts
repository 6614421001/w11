// src/app/api/tag/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

function parseId(idStr: string) {
  const id = Number.parseInt(idStr, 10);
  if (!Number.isFinite(id) || id <= 0) return null;
  return id;
}

// GET /api/tag/:id
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id: raw } = await ctx.params; // ✅ unwrap Promise
  const id = parseId(raw);

  if (!id) return NextResponse.json({ error: "Invalid id", got: raw }, { status: 400 });

  const item = await prisma.tag.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(item);
}

// PUT /api/tag/:id   { tag_name }
export async function PUT(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id: raw } = await ctx.params; // ✅ unwrap Promise
  const id = parseId(raw);

  if (!id) return NextResponse.json({ error: "Invalid id", got: raw }, { status: 400 });

  try {
    const body = await req.json();
    const tag_name = String(body?.tag_name ?? "").trim();

    if (!tag_name) {
      return NextResponse.json({ error: "tag_name is required" }, { status: 400 });
    }

    const updated = await prisma.tag.update({
      where: { id },
      data: { tag_name },
    });

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      if (err.code === "P2002") {
        return NextResponse.json({ error: "tag_name already exists" }, { status: 409 });
      }
    }
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

// DELETE /api/tag/:id
export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id: raw } = await ctx.params; // ✅ unwrap Promise
  const id = parseId(raw);

  if (!id) return NextResponse.json({ error: "Invalid id", got: raw }, { status: 400 });

  try {
    await prisma.tag.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted successfully" });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}

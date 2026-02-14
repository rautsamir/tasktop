import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = Number((await params).id);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const rows = await db.select().from(tasks).where(eq(tasks.id, id));
  if (rows.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(rows[0]);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = Number((await params).id);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = await request.json();
  const allowed = [
    "title",
    "description",
    "source",
    "sourceType",
    "owner",
    "dueDate",
    "status",
    "assignedAgent",
    "accountId",
    "category",
  ] as const;
  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };
  for (const key of allowed) {
    if (body[key] !== undefined) updates[key] = body[key];
  }
  const row = await db
    .update(tasks)
    .set(updates as Record<string, string>)
    .where(eq(tasks.id, id))
    .returning();
  if (row.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(row[0]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = Number((await params).id);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await db.delete(tasks).where(eq(tasks.id, id));
  return new NextResponse(null, { status: 204 });
}

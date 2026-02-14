import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks, accounts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const rows = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        source: tasks.source,
        sourceType: tasks.sourceType,
        owner: tasks.owner,
        dueDate: tasks.dueDate,
        status: tasks.status,
        assignedAgent: tasks.assignedAgent,
        accountId: tasks.accountId,
        category: tasks.category,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        accountName: accounts.name,
      })
      .from(tasks)
      .leftJoin(accounts, eq(tasks.accountId, accounts.id))
      .orderBy(desc(tasks.createdAt));
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const now = new Date().toISOString();
    const row = await db
      .insert(tasks)
      .values({
        title: body.title ?? "Untitled",
        description: body.description ?? null,
        source: body.source ?? null,
        sourceType: body.sourceType ?? "manual",
        owner: body.owner ?? null,
        dueDate: body.dueDate ?? null,
        status: body.status ?? "todo",
        assignedAgent: body.assignedAgent ?? null,
        accountId: body.accountId ?? null,
        category: body.category ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    const task = row[0];
    const out = { ...task, accountName: null as string | null };
    if (task.accountId) {
      const acc = await db.select({ name: accounts.name }).from(accounts).where(eq(accounts.id, task.accountId));
      if (acc[0]) out.accountName = acc[0].name;
    }
    return NextResponse.json(out);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}

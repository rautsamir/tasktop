import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks, accounts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { buildPromptForTask } from "@/lib/prompt";

/**
 * GET ?taskId=1 returns the prompt text for that task (for Copy prompt).
 * GET ?taskId=1&cursor=1 returns the Cursor deeplink URL.
 */
export async function GET(request: NextRequest) {
  const taskId = request.nextUrl.searchParams.get("taskId");
  const cursor = request.nextUrl.searchParams.get("cursor");
  if (!taskId) {
    return NextResponse.json(
      { error: "Missing taskId" },
      { status: 400 }
    );
  }
  const id = Number(taskId);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid taskId" }, { status: 400 });
  }
  const rows = await db.select().from(tasks).where(eq(tasks.id, id));
  if (rows.length === 0) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  const task = rows[0];
  let accountName: string | null = null;
  if (task.accountId) {
    const acc = await db.select({ name: accounts.name }).from(accounts).where(eq(accounts.id, task.accountId));
    if (acc[0]) accountName = acc[0].name;
  }
  const promptText = buildPromptForTask({
    ...task,
    accountName,
  });
  if (cursor) {
    const base = "cursor://anysphere.cursor-deeplink/prompt";
    const url = `${base}?text=${encodeURIComponent(promptText)}`;
    return NextResponse.json({ url, promptText });
  }
  return NextResponse.json({ promptText });
}

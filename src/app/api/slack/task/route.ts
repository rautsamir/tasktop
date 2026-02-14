import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { tasks, taskCategoryEnum } from "@/db/schema";

const bodySchema = z.object({
  slackUrl: z.string().url(),
  title: z.string().optional(),
  description: z.string().optional(),
  accountId: z.number().nullable().optional(),
  category: z.string().nullable().optional(),
});

/**
 * Create a task from a Slack message URL.
 * User pastes e.g. https://workspace.slack.com/archives/C123/p1234567890
 * We store it as source and sourceType=slack. No OAuth required for this flow.
 */
export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { slackUrl, title, description, accountId, category } = parsed.data;
  const now = new Date().toISOString();
  const row = await db
    .insert(tasks)
    .values({
      title: title?.trim() ?? "Task from Slack",
      description: description?.trim() ?? null,
      source: slackUrl,
      sourceType: "slack",
      status: "todo",
      accountId: accountId ?? null,
      category: (category && taskCategoryEnum.includes(category as (typeof taskCategoryEnum)[number]) ? category : null) as (typeof taskCategoryEnum)[number] | null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return NextResponse.json(row[0]);
}

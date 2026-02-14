import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { tasks, taskCategoryEnum } from "@/db/schema";
import OpenAI from "openai";

const bodySchema = z.object({
  text: z.string().min(1),
  sourceLink: z.string().url().nullable().optional(),
  accountId: z.number().nullable().optional(),
  category: z.string().nullable().optional(),
});

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

/**
 * Use OpenAI to extract structured tasks from meeting notes.
 * Returns array of { title, description?, owner?, dueDate? }.
 */
async function extractWithAI(text: string): Promise<
  Array<{ title: string; description?: string; owner?: string; dueDate?: string }>
> {
  if (!openai) {
    throw new Error("OPENAI_API_KEY is not set");
  }
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You extract action items and tasks from meeting notes. Reply with a JSON array of objects. Each object has: "title" (required, short), "description" (optional, longer context), "owner" (optional, person name if mentioned), "dueDate" (optional, YYYY-MM-DD if mentioned). Extract only clear action items or commitments. Return only valid JSON, no markdown. Example: [{"title":"Follow up on POC","owner":"John","dueDate":"2025-02-20"},{"title":"Add SSO in Q2","description":"Agreed with customer"}]`,
      },
      { role: "user", content: text },
    ],
    response_format: { type: "json_object" },
  });
  const raw = res.choices[0]?.message?.content;
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  const list = Array.isArray((parsed as { tasks?: unknown[] }).tasks)
    ? (parsed as { tasks: unknown[] }).tasks
    : Array.isArray(parsed)
      ? parsed
      : [];
  return list.map((t: Record<string, unknown>) => ({
    title: String(t.title ?? "Untitled"),
    description: t.description != null ? String(t.description) : undefined,
    owner: t.owner != null ? String(t.owner) : undefined,
    dueDate: t.dueDate != null ? String(t.dueDate) : undefined,
  }));
}

/**
 * Fallback: simple line-based extraction when no API key.
 * Lines that look like bullet points or "X to do Y" become tasks.
 */
function extractSimple(text: string): Array<{ title: string; description?: string; owner?: string; dueDate?: string }> {
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
  const result: Array<{ title: string; description?: string; owner?: string; dueDate?: string }> = [];
  for (const line of lines) {
    const cleaned = line.replace(/^[-*•]\s*/, "");
    if (cleaned.length < 3) continue;
    const match = cleaned.match(/^(.+?)\s+to\s+(.+)/i);
    const title = match ? `${match[2]} (${match[1]})` : cleaned;
    const ownerMatch = cleaned.match(/\b([A-Z][a-z]+)\s+to\s+/);
    const owner = ownerMatch ? ownerMatch[1] : undefined;
    const dateMatch = cleaned.match(/(?:by|due)\s+(\w+\s+\d{1,2}|^\d{4}-\d{2}-\d{2})/i) ?? cleaned.match(/(\d{4}-\d{2}-\d{2})/);
    let dueDate: string | undefined;
    if (dateMatch) {
      const d = dateMatch[1];
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) dueDate = d;
    }
    result.push({ title, owner, dueDate });
  }
  return result.slice(0, 20);
}

export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { text, sourceLink, accountId, category } = parsed.data;

  let extracted: Array<{ title: string; description?: string; owner?: string; dueDate?: string }>;
  try {
    if (openai) {
      extracted = await extractWithAI(text);
    } else {
      extracted = extractSimple(text);
    }
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Extraction failed" },
      { status: 500 }
    );
  }

  const now = new Date().toISOString();
  const source = sourceLink ?? null;
  let created = 0;
  for (const t of extracted) {
    await db.insert(tasks).values({
      title: t.title,
      description: t.description ?? null,
      source,
      sourceType: "meeting_notes",
      owner: t.owner ?? null,
      dueDate: t.dueDate ?? null,
      status: "todo",
      accountId: accountId ?? null,
      category: (category && taskCategoryEnum.includes(category as (typeof taskCategoryEnum)[number]) ? category : null) as (typeof taskCategoryEnum)[number] | null,
      createdAt: now,
      updatedAt: now,
    });
    created++;
  }

  return NextResponse.json({ created, tasks: extracted });
}

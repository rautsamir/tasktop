import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

async function extractWithAI(text: string): Promise<
  Array<{ title: string; description?: string; owner?: string; dueDate?: string }>
> {
  if (!openai) throw new Error("OPENAI_API_KEY is not set");
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You extract action items and tasks from meeting notes or document text. Reply with a JSON object with a "tasks" array. Each task: "title" (required), "description" (optional), "owner" (optional), "dueDate" (optional, YYYY-MM-DD). Return only valid JSON.`,
      },
      { role: "user", content: text.slice(0, 30000) },
    ],
    response_format: { type: "json_object" },
  });
  const raw = res.choices[0]?.message?.content;
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  const list = Array.isArray(parsed.tasks) ? parsed.tasks : [];
  return list.map((t: Record<string, unknown>) => ({
    title: String(t.title ?? "Untitled"),
    description: t.description != null ? String(t.description) : undefined,
    owner: t.owner != null ? String(t.owner) : undefined,
    dueDate: t.dueDate != null ? String(t.dueDate) : undefined,
  }));
}

/**
 * POST body: { docId: string, docUrl: string }
 * Fetches doc content via Google API (using session token), extracts tasks with AI, saves with source = docUrl.
 */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  const accessToken = (session as { accessToken?: string } | null)?.accessToken;
  if (!accessToken) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  const body = await request.json();
  const docId = body.docId as string;
  const docUrl = (body.docUrl as string) ?? `https://docs.google.com/document/d/${docId}/edit`;
  if (!docId) {
    return NextResponse.json(
      { error: "Missing docId" },
      { status: 400 }
    );
  }

  const exportRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${docId}/export?mimeType=text/plain`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!exportRes.ok) {
    return NextResponse.json(
      { error: "Failed to export doc" },
      { status: exportRes.status }
    );
  }
  const content = await exportRes.text();
  if (!content.trim()) {
    return NextResponse.json(
      { error: "Document is empty" },
      { status: 400 }
    );
  }

  let extracted: Array<{ title: string; description?: string; owner?: string; dueDate?: string }>;
  try {
    extracted = await extractWithAI(content);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Extraction failed" },
      { status: 500 }
    );
  }

  const now = new Date().toISOString();
  let created = 0;
  for (const t of extracted) {
    await db.insert(tasks).values({
      title: t.title,
      description: t.description ?? null,
      source: docUrl,
      sourceType: "google_docs",
      owner: t.owner ?? null,
      dueDate: t.dueDate ?? null,
      status: "todo",
      createdAt: now,
      updatedAt: now,
    });
    created++;
  }

  return NextResponse.json({ created, tasks: extracted });
}

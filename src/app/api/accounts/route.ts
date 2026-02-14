import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { accounts } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const all = await db.select().from(accounts).orderBy(desc(accounts.updatedAt));
    return NextResponse.json(all);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch accounts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const now = new Date().toISOString();
    const row = await db
      .insert(accounts)
      .values({
        name: body.name ?? "Unnamed account",
        aeName: body.aeName ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return NextResponse.json(row[0]);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}

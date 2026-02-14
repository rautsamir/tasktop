import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * List user's Google Docs (requires Google OAuth).
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  const accessToken = (session as { accessToken?: string } | null)?.accessToken;
  if (!accessToken) {
    return NextResponse.json(
      { error: "Not authenticated. Sign in with Google first." },
      { status: 401 }
    );
  }

  const res = await fetch(
    "https://www.googleapis.com/drive/v3/files?" +
      new URLSearchParams({
        q: "mimeType='application/vnd.google-apps.document' and trashed=false",
        orderBy: "modifiedTime desc",
        pageSize: "20",
        fields: "files(id,name,webViewLink)",
      }),
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    const err = await res.text();
    return NextResponse.json(
      { error: "Failed to list docs", details: err },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json({ files: data.files ?? [] });
}

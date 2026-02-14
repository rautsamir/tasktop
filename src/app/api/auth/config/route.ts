import { NextResponse } from "next/server";

/**
 * Public config for the client: whether Google OAuth is configured.
 * Used to show setup instructions when sign-in would fail.
 */
export async function GET() {
  const googleConfigured =
    !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;
  return NextResponse.json({ googleConfigured });
}

import { NextRequest, NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/google-calendar";

// GET /api/auth/google - Get Google OAuth URL
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const settingsId = searchParams.get("settingsId");

    if (!settingsId) {
      return NextResponse.json(
        { error: "Settings ID required" },
        { status: 400 }
      );
    }

    const authUrl = getAuthUrl(settingsId);

    return NextResponse.json({ url: authUrl });
  } catch (error) {
    console.error("Error generating auth URL:", error);
    return NextResponse.json(
      { error: "Failed to generate auth URL" },
      { status: 500 }
    );
  }
}

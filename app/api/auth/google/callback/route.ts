import { NextRequest, NextResponse } from "next/server";
import { getTokensFromCode } from "@/lib/google-calendar";

// GET /api/auth/google/callback - Handle OAuth callback
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state"); // settingsId
    const error = searchParams.get("error");

    if (error) {
      return NextResponse.redirect(
        new URL(`/settings/${state}?error=google_auth_failed`, request.url)
      );
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL(`/settings/${state}?error=missing_params`, request.url)
      );
    }

    const tokens = await getTokensFromCode(code);

    // Store tokens securely - in a real app, encrypt these
    // For now, redirect with a success message
    // The frontend will need to call another endpoint to save the tokens

    return NextResponse.redirect(
      new URL(
        `/settings/${state}?tab=integrations&google_connected=true&access_token=${encodeURIComponent(
          tokens.access_token || ""
        )}&refresh_token=${encodeURIComponent(tokens.refresh_token || "")}`,
        request.url
      )
    );
  } catch (error) {
    console.error("Error in Google callback:", error);
    const state = new URL(request.url).searchParams.get("state");
    return NextResponse.redirect(
      new URL(`/settings/${state}?error=google_callback_failed`, request.url)
    );
  }
}

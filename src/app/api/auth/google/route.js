import { NextResponse } from "next/server";
import crypto from "crypto";
import { GOOGLE_CALLBACK_PATH, getAppOrigin } from "@/lib/googleOAuth";

const sanitizeNext = (value) => {
  if (!value || typeof value !== "string") return "";
  if (!value.startsWith("/") || value.startsWith("//")) return "";
  return value;
};

export async function GET(request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const { searchParams } = new URL(request.url);
  const appOrigin = getAppOrigin(request.url);

  if (!clientId) {
    return NextResponse.redirect(
      `${appOrigin}/login?error=${encodeURIComponent("Google Sign-In is not configured (missing GOOGLE_CLIENT_ID).")}`
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const role = searchParams.get("role") === "seller" ? "seller" : "user";
  const nextPath = sanitizeNext(searchParams.get("next")) || (role === "seller" ? "/become-seller" : "");
  const redirectUri = `${appOrigin}${GOOGLE_CALLBACK_PATH}`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  const payload = JSON.stringify({ state, role, next: nextPath, redirectUri });
  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
  response.cookies.set("gb_oauth_state", payload, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  return response;
}

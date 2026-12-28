import { NextResponse } from "next/server";

export const GOOGLE_CALLBACK_PATH = "/api/auth/callback/google";

export const getBackendBaseUrl = () =>
  (
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:8000"
  ).replace(/\/$/, "");

export const getAppOrigin = (requestUrl) =>
  (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    new URL(requestUrl).origin
  ).replace(/\/$/, "");

const dashboardForRole = (role) => {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
};

export async function handleGoogleCallback(request, callbackPath = GOOGLE_CALLBACK_PATH) {
  const { searchParams } = new URL(request.url);
  const appOrigin = getAppOrigin(request.url);
  const code = searchParams.get("code");
  const stateParam = searchParams.get("state");
  const oauthError = searchParams.get("error");

  const failRedirect = (message) => {
    const res = NextResponse.redirect(
      `${appOrigin}/login?error=${encodeURIComponent(message)}`
    );
    res.cookies.delete("gb_oauth_state");
    return res;
  };

  if (oauthError) {
    return failRedirect("Google sign-in was cancelled or denied.");
  }

  const rawStateCookie = request.cookies.get("gb_oauth_state")?.value;
  if (!code || !stateParam || !rawStateCookie) {
    return failRedirect("Invalid Google sign-in session. Please try again.");
  }

  let saved;
  try {
    saved = JSON.parse(rawStateCookie);
  } catch {
    return failRedirect("Invalid Google sign-in state. Please try again.");
  }

  if (!saved?.state || saved.state !== stateParam) {
    return failRedirect("Security check failed for Google sign-in. Please try again.");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return failRedirect("Google Sign-In is not configured on the server.");
  }

  let tokenData;
  try {
    const redirectUri = saved.redirectUri || `${appOrigin}${callbackPath}`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.id_token) {
      const detail = tokenData.error_description || tokenData.error || "invalid response";
      return failRedirect(`Google token exchange failed: ${detail}`);
    }
  } catch (err) {
    console.error("Google token exchange error:", err);
    return failRedirect("Could not contact Google OAuth servers. Check your internet connection and try again.");
  }

  const backendBase = getBackendBaseUrl();
  try {
    const authRes = await fetch(`${backendBase}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idToken: tokenData.id_token,
        role: saved.role === "seller" ? "seller" : "user",
      }),
    });

    const authData = await authRes.json().catch(() => ({}));
    if (!authRes.ok || !authData?.data?.token) {
      return failRedirect(authData?.message || "Could not complete Google sign-in.");
    }

    const { token, user } = authData.data;
    const safeNext =
      saved.next && saved.next.startsWith("/") && !saved.next.startsWith("//")
        ? saved.next
        : dashboardForRole(user?.role);

    const response = NextResponse.redirect(`${appOrigin}${safeNext}`);
    response.cookies.set("token", token, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    response.cookies.delete("gb_oauth_state");
    return response;
  } catch (err) {
    console.error("Backend Google auth error:", err);
    const code = err?.cause?.code || err?.code;
    if (code === "ECONNREFUSED") {
      return failRedirect(`Cannot reach backend at ${backendBase}. Start the backend server (cd app && npm run dev) and try again.`);
    }
    return failRedirect(`Backend auth request failed (${backendBase}). Check that the backend server is running.`);
  }
}

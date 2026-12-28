import { handleGoogleCallback } from "@/lib/googleOAuth";

export async function GET(request) {
  return handleGoogleCallback(request, "/api/auth/google/callback");
}

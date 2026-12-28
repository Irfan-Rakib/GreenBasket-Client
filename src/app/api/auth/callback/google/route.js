import { handleGoogleCallback, GOOGLE_CALLBACK_PATH } from "@/lib/googleOAuth";

export async function GET(request) {
  return handleGoogleCallback(request, GOOGLE_CALLBACK_PATH);
}

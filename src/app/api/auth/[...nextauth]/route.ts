import type { NextRequest } from "next/server";
import { handlers } from "@/lib/auth";
import { checkRateLimit, recordGoogleCaptchaApproval } from "@/lib/db/store";
import { getEnv } from "@/lib/env";
import { extractClientIp, verifyRecaptchaToken } from "@/lib/recaptcha";

export const { GET } = handlers;

function signInError(req: NextRequest, error: string, status: number) {
  const url = new URL("/auth/signin", req.url);
  url.searchParams.set("error", error);
  // next-auth/react expects a redirect URL even for failed sign-in requests.
  return Response.json({ url: url.href }, { status });
}

export async function POST(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname !== "/api/auth/signin/google") {
    // Auth.js accepts some noncanonical paths. Allow only the other POST
    // actions used by this app, so no alternate path can start Google OAuth.
    if (["/api/auth/callback/credentials", "/api/auth/session", "/api/auth/signout"].includes(pathname)) {
      return handlers.POST(req);
    }
    return signInError(req, "AccessDenied", 404);
  }

  const secret = process.env.AUTH_SECRET?.trim();
  if (!getEnv().hasGoogleAuth || !secret || secret === "replace-with-a-long-random-secret") {
    return signInError(req, "Configuration", 503);
  }
  // The app uses the provider's configured authorization parameters only.
  if (search || !req.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) {
    return signInError(req, "RecaptchaFailed", 400);
  }

  const ip = extractClientIp(req.headers);
  if (!(await checkRateLimit(`recaptcha:${ip || "local"}`, 30, 60)).allowed) {
    return signInError(req, "RateLimited", 429);
  }
  const form = await req.clone().formData().catch(() => null);
  const action = form?.get("action");
  const token = form?.get("recaptchaToken");
  if ((action !== "google_login" && action !== "google_register") || typeof token !== "string") {
    return signInError(req, "RecaptchaFailed", 400);
  }
  const verification = await verifyRecaptchaToken(token, action, ip);
  if (!verification.ok) {
    return signInError(req, "RecaptchaFailed", 403);
  }

  const response = await handlers.POST(req);
  const redirect = req.headers.has("X-Auth-Return-Redirect")
    ? (await response.clone().json().catch(() => null))?.url
    : response.headers.get("location");
  const target = typeof redirect === "string" ? new URL(redirect, req.url) : null;
  if (target?.origin === "https://accounts.google.com") {
    const state = target.searchParams.get("state");
    if (!state) return signInError(req, "Configuration", 503);
    // Persist the approval before releasing Auth.js's redirect and state cookie.
    try {
      await recordGoogleCaptchaApproval(state);
    } catch (err) {
      console.error("[Auth] Failed to record Google CAPTCHA approval:", err);
      return signInError(req, "Configuration", 503);
    }
  }
  return response;
}

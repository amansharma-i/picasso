import { getEnv } from "@/lib/env";

export type RecaptchaAction = "login" | "register" | "google_login" | "google_register";

export interface RecaptchaVerifyResult {
  ok: boolean;
  score: number | null;
  action: string | null;
  skipped?: boolean;
  error?: string;
}

interface GoogleSiteVerifyResponse {
  success: boolean;
  score?: number;
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  "error-codes"?: string[];
}

const SITEVERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

export async function verifyRecaptchaToken(
  token: string | undefined | null,
  expectedAction: RecaptchaAction,
  remoteIp?: string | null
): Promise<RecaptchaVerifyResult> {
  const { recaptchaSecretKey, recaptchaMinScore, hasRecaptcha } = getEnv();

  if (!hasRecaptcha) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        score: null,
        action: null,
        error: "reCAPTCHA v3 is not configured on this server.",
      };
    }
    return {
      ok: true,
      score: null,
      action: expectedAction,
      skipped: true,
    };
  }

  const trimmedToken = token?.trim() || "";
  if (!trimmedToken) {
    return {
      ok: false,
      score: null,
      action: null,
      error: "Security check token missing. Please refresh and try again.",
    };
  }

  const params = new URLSearchParams({
    secret: recaptchaSecretKey,
    response: trimmedToken,
  });
  if (remoteIp) {
    params.set("remoteip", remoteIp);
  }

  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        ok: false,
        score: null,
        action: null,
        error: "Unable to reach reCAPTCHA verification service.",
      };
    }

    const data = (await res.json()) as GoogleSiteVerifyResponse;

    const errorCodes = data["error-codes"];
    // Google can return a static score when the v3 key exceeds its quota.
    if (errorCodes?.length) {
      if (errorCodes.includes("Over free quota.")) {
        console.warn("[reCAPTCHA] Site Verify quota exceeded; verification rejected.");
      }
      return {
        ok: false,
        score: null,
        action: null,
        error: "reCAPTCHA verification failed. Please try again.",
      };
    }

    if (!data.success) {
      return {
        ok: false,
        score: data.score ?? null,
        action: data.action ?? null,
        error: "reCAPTCHA verification failed. Please try again.",
      };
    }

    const isGoogleAuth = expectedAction === "google_login" || expectedAction === "google_register";
    if (data.action !== expectedAction && (isGoogleAuth || data.action)) {
      return {
        ok: false,
        score: data.score ?? null,
        action: data.action ?? null,
        error: "reCAPTCHA action mismatch. Please refresh and retry.",
      };
    }

    const score = typeof data.score === "number" ? data.score : 0;
    if (score < recaptchaMinScore) {
      return {
        ok: false,
        score,
        action: data.action ?? null,
        error: "Suspicious activity detected. Please try again shortly.",
      };
    }

    return {
      ok: true,
      score,
      action: data.action ?? expectedAction,
      skipped: false,
    };
  } catch (err) {
    console.error("[reCAPTCHA] Verification error:", err);
    return {
      ok: false,
      score: null,
      action: null,
      error: "Security verification failed unexpectedly.",
    };
  }
}

export function extractClientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || null;
  }
  return headers.get("x-real-ip")?.trim() || null;
}

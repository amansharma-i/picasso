import type { SystemCapabilities } from "@/lib/types";

const DISALLOWED_AUTH_SECRETS = new Set([
  "replace-with-a-long-random-secret",
  "picasso-dev-ephemeral-secret-change-in-production",
  "picasso-build-placeholder-secret",
]);

function readValidatedAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim() || "";
  return DISALLOWED_AUTH_SECRETS.has(configured) ? "" : configured;
}

export function getEnv() {
  const mongodbUri = process.env.MONGODB_URI?.trim() || "";
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const googleClientId = process.env.AUTH_GOOGLE_ID?.trim() || "";
  const googleClientSecret = process.env.AUTH_GOOGLE_SECRET?.trim() || "";
  const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";
  const recaptchaSecretKey = process.env.RECAPTCHA_SECRET_KEY?.trim() || "";
  const parsedMinScore = Number.parseFloat(process.env.RECAPTCHA_MIN_SCORE || "0.5");
  const recaptchaMinScore =
    Number.isFinite(parsedMinScore) && parsedMinScore >= 0 && parsedMinScore <= 1
      ? parsedMinScore
      : 0.5;
  const authSecret = readValidatedAuthSecret();

  return {
    mongodbUri,
    geminiApiKey,
    geminiModel,
    googleClientId,
    googleClientSecret,
    recaptchaSiteKey,
    recaptchaSecretKey,
    recaptchaMinScore,
    authSecret,
    hasMongo: mongodbUri.length > 0,
    hasAuthSecret: authSecret.length > 0,
    hasGemini: geminiApiKey.length > 0,
    hasGoogleAuth: googleClientId.length > 0 && googleClientSecret.length > 0,
    hasRecaptcha: recaptchaSiteKey.length > 0 && recaptchaSecretKey.length > 0,
  };
}

export function requireAuthSecret(): string {
  const secret = readValidatedAuthSecret();
  if (!secret) {
    throw new Error(
      "AUTH_SECRET is required and must be a non-empty, non-placeholder value. Generate a unique secret with `npx auth secret` (or `openssl rand -base64 32`) and set it for this environment."
    );
  }
  return secret;
}

export function getCapabilities(): SystemCapabilities {
  const env = getEnv();
  return {
    mongodbConfigured: env.hasMongo,
    geminiConfigured: env.hasGemini,
    googleAuthConfigured: env.hasGoogleAuth,
    recaptchaConfigured: env.hasRecaptcha,
    geminiModel: env.geminiModel,
    storageMode: "mongodb",
  };
}

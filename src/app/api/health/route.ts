import { NextResponse } from "next/server";
import { getCapabilities } from "@/lib/env";
import { getSqlite } from "@/lib/db/sqlite";

export async function GET() {
  const capabilities = getCapabilities();

  let sqliteHealthy = false;
  let sqliteVersion = "";
  try {
    const db = getSqlite();
    const row = db.prepare("SELECT sqlite_version() as version").get() as { version: string };
    sqliteVersion = row.version;
    sqliteHealthy = true;
  } catch {
    sqliteHealthy = false;
  }

  return NextResponse.json({
    ok: sqliteHealthy,
    capabilities,
    services: {
      sqlite: sqliteHealthy ? `connected (${sqliteVersion})` : "error",
      gemini: capabilities.geminiConfigured ? `ready (${capabilities.geminiModel})` : "preview-mode",
      googleAuth: capabilities.googleAuthConfigured ? "configured" : "setup-pending",
      recaptcha: capabilities.recaptchaConfigured ? "active (v3)" : "setup-pending",
    },
    timestamp: new Date().toISOString(),
  });
}

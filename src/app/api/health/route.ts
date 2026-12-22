import { NextResponse } from "next/server";
import { getCapabilities } from "@/lib/env";
import { connectMongo, getMongoStatus } from "@/lib/db/mongodb";

export async function GET() {
  const capabilities = getCapabilities();

  let mongoStatus = getMongoStatus();
  if (capabilities.mongodbConfigured && mongoStatus !== "connected") {
    try {
      await connectMongo();
      mongoStatus = getMongoStatus();
    } catch {
      mongoStatus = "disconnected";
    }
  }

  return NextResponse.json({
    ok: mongoStatus === "connected",
    capabilities,
    services: {
      mongodb: mongoStatus,
      gemini: capabilities.geminiConfigured ? `ready (${capabilities.geminiModel})` : "preview-mode",
      googleAuth: capabilities.googleAuthConfigured ? "configured" : "setup-pending",
      recaptcha: capabilities.recaptchaConfigured ? "active (v3)" : "setup-pending",
    },
    timestamp: new Date().toISOString(),
  });
}

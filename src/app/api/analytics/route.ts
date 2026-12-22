import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/auth-helper";
import { getAnalyticsSummary } from "@/lib/db/store";
import { getCapabilities } from "@/lib/env";

export async function GET() {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const analytics = await getAnalyticsSummary(actor.userId);
  const capabilities = getCapabilities();

  return NextResponse.json({
    analytics,
    capabilities,
    isLocalPreview: false,
  });
}

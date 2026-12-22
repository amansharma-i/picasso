import { NextRequest, NextResponse } from "next/server";
import { recaptchaCheckSchema } from "@/lib/validation";
import { extractClientIp, verifyRecaptchaToken } from "@/lib/recaptcha";
import { checkRateLimit } from "@/lib/db/store";

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req.headers) || "local";
    const rl = await checkRateLimit(`recaptcha:${ip}`, 30, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many verification requests. Please pause a moment." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = recaptchaCheckSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid verification request." },
        { status: 400 }
      );
    }

    const result = await verifyRecaptchaToken(
      parsed.data.token,
      parsed.data.action,
      ip === "local" ? null : ip
    );

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, score: result.score, error: result.error || "Verification failed." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      score: result.score,
      action: result.action,
      skipped: Boolean(result.skipped),
    });
  } catch (err) {
    console.error("[API POST /api/auth/recaptcha]", err);
    return NextResponse.json(
      { ok: false, error: "Unable to process reCAPTCHA verification." },
      { status: 500 }
    );
  }
}

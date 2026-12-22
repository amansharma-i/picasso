import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation";
import { extractClientIp, verifyRecaptchaToken } from "@/lib/recaptcha";
import { checkRateLimit, logAnalyticsEvent } from "@/lib/db/store";
import { createCredentialsUser, findAuthUserByEmail } from "@/lib/db/users-repository";
import { hashPassword } from "@/lib/password";

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req.headers) || "local";
    const rl = await checkRateLimit(`register:${ip}`, 10, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many sign-up attempts. Please try again in a minute." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your registration details." },
        { status: 400 }
      );
    }

    const { name, email, password, recaptchaToken } = parsed.data;

    // Verify Google reCAPTCHA v3 server-side before creating an account
    const recaptcha = await verifyRecaptchaToken(
      recaptchaToken,
      "register",
      ip === "local" ? null : ip
    );
    if (!recaptcha.ok) {
      return NextResponse.json(
        { error: recaptcha.error || "reCAPTCHA verification failed. Please try again." },
        { status: 403 }
      );
    }

    const existing = await findAuthUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const created = await createCredentialsUser({ name, email, passwordHash });

    await logAnalyticsEvent(created.id, "user_registered", {
      metadata: {
        storage: created.storage,
        recaptchaSkipped: Boolean(recaptcha.skipped),
      },
    });

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: created.id,
          name: created.name,
          email: created.email,
          storage: created.storage,
        },
        recaptcha: {
          score: recaptcha.score,
          skipped: Boolean(recaptcha.skipped),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API POST /api/auth/register]", err);
    return NextResponse.json(
      { error: "Could not create your account right now. Please try again." },
      { status: 500 }
    );
  }
}

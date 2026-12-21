"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { SpotlightCard } from "@/components/SpotlightCard";
import { useRecaptcha } from "@/components/RecaptchaProvider";
import { useToast } from "@/components/Toast";
import type { SystemCapabilities } from "@/lib/types";

interface AuthFormClientProps {
  mode: "login" | "register";
  capabilities: SystemCapabilities;
}

async function safeParseJson<T extends Record<string, unknown>>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text.trim()) {
    return {} as T;
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    return {} as T;
  }
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: Math.max(1, score), label: "Weak", color: "bg-rose-400" };
  if (score === 2) return { score, label: "Fair", color: "bg-amber-400" };
  if (score === 3) return { score, label: "Good", color: "bg-cyan-400" };
  return { score, label: "Strong", color: "bg-emerald-400" };
}

export function AuthFormClient({ mode, capabilities }: AuthFormClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { execute: executeRecaptcha, isConfigured: recaptchaLive, isReady: recaptchaReady } =
    useRecaptcha();

  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isRegister) {
      if (name.trim().length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const action = isRegister ? "register" : "login";
      const recaptchaToken = await executeRecaptcha(action);

      if (isRegister) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            confirmPassword,
            recaptchaToken,
          }),
        });
        const data = await safeParseJson<{ error?: string }>(res);
        if (!res.ok) {
          throw new Error(data.error || `Registration failed (HTTP ${res.status}).`);
        }

        // Automatically sign in the newly registered user with a fresh login token
        const loginToken = await executeRecaptcha("login");
        const loginRes = await signIn("credentials", {
          email: email.trim().toLowerCase(),
          password,
          recaptchaToken: loginToken,
          redirect: false,
        });

        if (loginRes?.error) {
          pushToast({
            kind: "success",
            title: "Account created!",
            description: "Please sign in with your new email and password.",
          });
          router.push("/auth/signin");
          return;
        }

        pushToast({
          kind: "success",
          title: "Welcome to Picasso!",
          description: "Your account is ready.",
        });
        router.push("/studio");
        router.refresh();
      } else {
        const res = await signIn("credentials", {
          email: email.trim().toLowerCase(),
          password,
          recaptchaToken,
          redirect: false,
        });

        if (res?.error) {
          if (res.code === "recaptcha_failed") {
            throw new Error("reCAPTCHA verification failed. Please refresh and try again.");
          }
          throw new Error("Invalid email or password.");
        }

        pushToast({
          kind: "success",
          title: "Welcome back!",
          description: "Signed in securely.",
        });
        router.push("/studio");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const action = isRegister ? "google_register" : "google_login";
      const recaptchaToken = await executeRecaptcha(action);

      // Verify reCAPTCHA v3 server-side before redirecting to Google OAuth
      const checkRes = await fetch("/api/auth/recaptcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: recaptchaToken, action }),
      });
      const checkData = await safeParseJson<{ ok?: boolean; error?: string }>(checkRes);
      if (!checkRes.ok || !checkData.ok) {
        throw new Error(
          checkData.error ||
            `Verification service returned an unexpected response (HTTP ${checkRes.status}). Please check server logs and reCAPTCHA environment variables.`
        );
      }

      await signIn("google", { callbackUrl: "/studio" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-lg items-center justify-center px-4 py-10 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        <SpotlightCard className="p-6 shadow-2xl sm:p-9">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto mb-4 flex w-fit items-center justify-center">
              <BrandMark className="h-11 w-11" />
            </div>
            <h1 className="font-serif text-4xl text-stone-50">
              {isRegister ? "Create your studio" : "Welcome back"}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm text-stone-400">
              {isRegister
                ? "Start forging branching worlds, remixes, and exportable stories."
                : "Sign in to access your stories, branches, and synced drafts."}
            </p>
          </div>

          {/* Sign In / Register Switcher */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
            <Link
              href="/auth/signin"
              className={`relative rounded-xl py-2 text-center text-xs font-semibold transition ${
                !isRegister ? "text-amber-100" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {!isRegister && (
                <motion.span
                  layoutId="auth-mode-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-xl border border-amber-400/35 bg-amber-400/15"
                />
              )}
              <span className="relative z-10">Sign In</span>
            </Link>
            <Link
              href="/auth/register"
              className={`relative rounded-xl py-2 text-center text-xs font-semibold transition ${
                isRegister ? "text-amber-100" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {isRegister && (
                <motion.span
                  layoutId="auth-mode-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-xl border border-amber-400/35 bg-amber-400/15"
                />
              )}
              <span className="relative z-10">Register</span>
            </Link>
          </div>

          {/* Live reCAPTCHA v3 Status Pill */}
          <div className="mt-5 flex items-center justify-center">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
                recaptchaLive
                  ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                  : "border-amber-400/25 bg-amber-400/10 text-amber-200"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {recaptchaLive
                ? recaptchaReady
                  ? "Protected by reCAPTCHA v3"
                  : "Initializing reCAPTCHA v3..."
                : "reCAPTCHA v3 ready (add keys in .env.local)"}
            </span>
          </div>

          {/* Error Banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-medium text-stone-300"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-500" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aria Voss"
                    className="w-full rounded-xl border border-white/10 bg-[#08070d]/90 py-2.5 pr-4 pl-10 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium text-stone-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#08070d]/90 py-2.5 pr-4 pl-10 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-medium text-stone-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={isRegister ? 8 : 1}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isRegister ? "Minimum 8 characters" : "Enter your password"}
                  className="w-full rounded-xl border border-white/10 bg-[#08070d]/90 py-2.5 pr-10 pl-10 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-stone-500 transition hover:text-stone-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {isRegister && password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          lvl <= strength.score ? strength.color : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-stone-400">
                    Password strength: <span className="font-medium text-stone-200">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block text-xs font-medium text-stone-300"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-500" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-white/10 bg-[#08070d]/90 py-2.5 pr-4 pl-10 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none focus:ring-2 focus:ring-amber-400/15"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="animate-shimmer flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-400 to-violet-500 px-5 py-3 text-sm font-semibold text-stone-950 shadow-[0_12px_32px_-12px_rgba(245,166,35,0.65)] transition hover:brightness-110 active:scale-[0.985] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isRegister ? "Creating account..." : "Verifying & signing in..."}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {isRegister ? "Create Account" : "Sign In"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] uppercase tracking-wider text-stone-500">or</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Google OAuth Button (protected by reCAPTCHA v3 pre-flight check) */}
          {capabilities.googleAuthConfigured ? (
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={submitting || googleLoading}
              className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-stone-900 shadow-lg transition hover:bg-stone-100 active:scale-[0.985] disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-stone-700" />
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
              )}
              {isRegister ? "Sign up with Google" : "Continue with Google"}
            </button>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-xs text-stone-400">
              Google OAuth ready — add{" "}
              <code className="rounded bg-black/40 px-1 text-stone-200">AUTH_GOOGLE_ID</code> &amp;{" "}
              <code className="rounded bg-black/40 px-1 text-stone-200">AUTH_GOOGLE_SECRET</code>{" "}
              to enable one-tap Google {isRegister ? "sign-up" : "sign-in"}.
            </div>
          )}

          {/* Switch hint + quick studio preview */}
          <p className="mt-5 text-center text-xs text-stone-400">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link href="/auth/signin" className="font-semibold text-amber-300 hover:text-amber-200">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to Picasso?{" "}
                <Link href="/auth/register" className="font-semibold text-amber-300 hover:text-amber-200">
                  Create an account
                </Link>
              </>
            )}
          </p>

          {/* Storage / security notes */}
          <div className="mt-6 space-y-1.5 border-t border-white/[0.08] pt-4 text-[11px] text-stone-400">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Accounts &amp; stories stored locally in SQLite (WAL mode)
            </p>
            <p className="text-[10px] leading-relaxed text-stone-500">
              By continuing, you agree to Picasso&apos;s{" "}
              <Link href="/terms" className="underline hover:text-stone-300">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-stone-300">
                Privacy Policy
              </Link>
              . This site is protected by reCAPTCHA and the Google{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-stone-300"
              >
                Privacy Policy
              </a>{" "}
              and{" "}
              <a
                href="https://policies.google.com/terms"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-stone-300"
              >
                Terms of Service
              </a>{" "}
              apply.
            </p>
          </div>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}

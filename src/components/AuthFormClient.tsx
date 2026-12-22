"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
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

  if (score <= 1) return { score: Math.max(1, score), label: "Weak", color: "bg-[#e5484d]" };
  if (score === 2) return { score, label: "Fair", color: "bg-[#d99a3e]" };
  if (score === 3) return { score, label: "Good", color: "bg-[#aaa398]" };
  return { score, label: "Strong", color: "bg-[#4cc38a]" };
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  RecaptchaFailed: "Security verification failed. Refresh the page and try again.",
  RateLimited: "Too many sign-in attempts. Wait a minute and try again.",
  Configuration: "Google sign-in is not configured properly on this server.",
  AccessDenied: "Sign-in was denied. Please try again.",
  OAuthCallbackError: "Google sign-in could not be completed. Please try again.",
};

export function AuthFormClient({ mode, capabilities }: AuthFormClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const { execute: executeRecaptcha, isConfigured: recaptchaLive, isReady: recaptchaReady } =
    useRecaptcha();

  const isRegister = mode === "register";
  const urlErrorCode = searchParams.get("error");
  const initialError = urlErrorCode
    ? AUTH_ERROR_MESSAGES[urlErrorCode] || "Authentication failed. Please try again."
    : null;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isRegister) {
      if (name.trim().length < 2) {
        setError("Name must be at least 2 characters");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match");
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
          throw new Error(data.error || `Registration failed (HTTP ${res.status})`);
        }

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
            title: "Account created",
            description: "Sign in with your email and password.",
          });
          router.push("/auth/signin");
          return;
        }

        pushToast({
          kind: "success",
          title: "Account created",
          description: "Redirecting to Studio.",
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
            throw new Error("reCAPTCHA verification failed. Refresh and try again");
          }
          throw new Error("Invalid email or password");
        }

        pushToast({
          kind: "success",
          title: "Signed in",
        });
        router.push("/studio");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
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

      // Send recaptchaToken and action directly in the POST /api/auth/signin/google
      // form body so the server verifies them once and binds approval to OAuth state.
      await signIn("google", {
        callbackUrl: "/studio",
        recaptchaToken,
        action,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-in");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center justify-center px-4 py-12">
      <div className="surface-card w-full rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2 text-[#efe9de]">
          <BrandMark className="h-5 w-5" />
          <span className="font-serif text-xl leading-none">Picasso</span>
        </div>

        <h1 className="mt-5 font-serif text-3xl text-[#efe9de]">
          {isRegister ? "Create account" : "Sign in"}
        </h1>
        <p className="mt-1.5 text-sm text-[#aaa398]">
          {isRegister
            ? "Save multi-chapter stories, branches, and drafts"
            : "Access your story library and saved drafts"}
        </p>

        {/* Mode switcher */}
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg border border-[rgba(239,233,222,0.08)] bg-[#161513] p-1">
          <Link
            href="/auth/signin"
            className={`rounded-md py-1.5 text-center text-xs font-medium transition-colors ${
              !isRegister ? "bg-[#262421] text-[#efe9de]" : "text-[#8a847a] hover:text-[#efe9de]"
            }`}
          >
            Sign in
          </Link>
          <Link
            href="/auth/register"
            className={`rounded-md py-1.5 text-center text-xs font-medium transition-colors ${
              isRegister ? "bg-[#262421] text-[#efe9de]" : "text-[#8a847a] hover:text-[#efe9de]"
            }`}
          >
            Register
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-[rgba(229,72,77,0.3)] bg-[rgba(229,72,77,0.08)] p-3 text-xs text-[#f3b5b7]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e5484d]" strokeWidth={1.5} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-xs text-[#aaa398]">
                Full name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a847a]"
                  strokeWidth={1.5}
                />
                <input
                  id="auth-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-10 w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] pr-3 pl-9 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs text-[#aaa398]">
              Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a847a]"
                strokeWidth={1.5}
              />
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] pr-3 pl-9 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-xs text-[#aaa398]">
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a847a]"
                strokeWidth={1.5}
              />
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? "At least 8 characters" : "Password"}
                className="h-10 w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] pr-9 pl-9 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#8a847a] transition-colors hover:text-[#efe9de]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>
            </div>

            {isRegister && password.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1 flex-1 rounded-sm transition-colors ${
                        lvl <= strength.score ? strength.color : "bg-[#262421]"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#8a847a]">
                  Strength: {strength.label}
                </p>
              </div>
            )}
          </div>

          {isRegister && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="mb-1.5 block text-xs text-[#aaa398]"
              >
                Confirm password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a847a]"
                  strokeWidth={1.5}
                />
                <input
                  id="auth-confirm-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="h-10 w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] pr-3 pl-9 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || googleLoading}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#efe9de] px-4 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 hover:bg-[#e3dacb] active:scale-[0.985] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />}
            {submitting
              ? isRegister
                ? "Creating account"
                : "Signing in"
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[rgba(239,233,222,0.08)]" />
          <span className="text-xs text-[#8a847a]">or</span>
          <div className="h-px flex-1 bg-[rgba(239,233,222,0.08)]" />
        </div>

        {capabilities.googleAuthConfigured ? (
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={submitting || googleLoading}
            className="flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-[rgba(239,233,222,0.12)] bg-[#262421] px-4 text-sm font-medium text-[#efe9de] transition-colors hover:bg-[#2f2c28] disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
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
          <p className="rounded-lg border border-[rgba(239,233,222,0.08)] bg-[#161513] px-3 py-2.5 text-center text-xs text-[#8a847a]">
            Google OAuth is not configured on this server
          </p>
        )}

        <div className="mt-6 space-y-2 border-t border-[rgba(239,233,222,0.08)] pt-4 text-[11px] leading-relaxed text-[#8a847a]">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#8a847a]" strokeWidth={1.5} />
            {recaptchaLive
              ? recaptchaReady
                ? "Protected by reCAPTCHA v3"
                : "Loading reCAPTCHA v3"
              : "reCAPTCHA v3 not configured"}
          </p>
          <p>
            By continuing, you agree to Picasso&apos;s{" "}
            <Link href="/terms" className="underline hover:text-[#efe9de]">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-[#efe9de]">
              Privacy Policy
            </Link>
            . Google{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-[#efe9de]"
            >
              Privacy Policy
            </a>{" "}
            and{" "}
            <a
              href="https://policies.google.com/terms"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-[#efe9de]"
            >
              Terms of Service
            </a>{" "}
            apply.
          </p>
        </div>
      </div>
    </div>
  );
}

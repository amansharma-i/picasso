import type { Metadata } from "next";
import { AuthFormClient } from "@/components/AuthFormClient";
import { getCapabilities } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to Picasso protected by Google reCAPTCHA v3.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SignInPage() {
  const capabilities = getCapabilities();
  return <AuthFormClient mode="login" capabilities={capabilities} />;
}

import type { Metadata } from "next";
import { AuthFormClient } from "@/components/AuthFormClient";
import { getCapabilities } from "@/lib/env";

export const metadata: Metadata = {
  title: "Register",
  description: "Create your Picasso account protected by Google reCAPTCHA v3.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegisterPage() {
  const capabilities = getCapabilities();
  return <AuthFormClient mode="register" capabilities={capabilities} />;
}

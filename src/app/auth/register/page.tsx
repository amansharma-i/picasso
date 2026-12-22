import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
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
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#8a847a]" strokeWidth={1.5} />
        </div>
      }
    >
      <AuthFormClient mode="register" capabilities={capabilities} />
    </Suspense>
  );
}

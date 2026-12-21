import type { Metadata } from "next";
import { AnalyticsClient } from "@/components/AnalyticsClient";
import { getCapabilities } from "@/lib/env";

export const metadata: Metadata = {
  title: "Insights & System Health",
  description: "Monitor SQLite WAL database, Gemini AI, Google Auth, and reCAPTCHA v3 status.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AnalyticsPage() {
  const capabilities = getCapabilities();
  return <AnalyticsClient initialCapabilities={capabilities} />;
}

import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import type { SystemCapabilities } from "@/lib/types";

export function Footer({ capabilities }: { capabilities: SystemCapabilities }) {
  return (
    <footer className="no-print mt-24 border-t border-[rgba(239,233,222,0.08)] bg-[#12110f] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="inline-flex items-center gap-2 text-[#efe9de]">
              <BrandMark className="h-5 w-5" />
              <span className="font-serif text-[22px] leading-none">Picasso</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#8a847a]">
              Writing and reading studio for multi-chapter branching fiction
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#aaa398]">
            <Link href="/studio" className="transition-colors hover:text-[#efe9de]">
              Studio
            </Link>
            <Link href="/library" className="transition-colors hover:text-[#efe9de]">
              Library
            </Link>
            <Link href="/analytics" className="transition-colors hover:text-[#efe9de]">
              Insights
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-[#efe9de]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-[#efe9de]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[rgba(239,233,222,0.08)] pt-6 text-xs text-[#8a847a] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono tabular-nums">© 2026 Picasso · picasso.zeap.lol</p>
          <p className="font-mono">
            {capabilities.mongodbConfigured ? "MongoDB" : "MongoDB not configured"} ·{" "}
            {capabilities.geminiConfigured
              ? capabilities.geminiModel
              : "Preview engine"}{" "}
            · {capabilities.googleAuthConfigured ? "Google Auth" : "Auth setup pending"}
          </p>
        </div>
      </div>
    </footer>
  );
}

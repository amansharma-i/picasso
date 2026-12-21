import Link from "next/link";
import { Database, ShieldCheck, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import type { SystemCapabilities } from "@/lib/types";

export function Footer({ capabilities }: { capabilities: SystemCapabilities }) {
  return (
    <footer className="no-print mt-20 border-t border-white/[0.06] bg-[#060509]/70 px-4 py-10 backdrop-blur-md sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-7 w-7" />
              <span className="font-serif text-xl text-stone-100">Picasso</span>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-stone-400">
              An interactive AI narrative studio crafted for storytellers, world-builders, and late-night dreamers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-stone-300">
              <Database className="h-3.5 w-3.5 text-violet-400" />
              Database: SQLite (WAL)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-stone-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {capabilities.geminiConfigured ? `Gemini (${capabilities.geminiModel})` : "Gemini Preview Mode"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-stone-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              {capabilities.googleAuthConfigured ? "Google Auth Live" : "Google Auth Ready"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-stone-400">
            <Link href="/studio" className="transition hover:text-amber-300">Studio</Link>
            <Link href="/library" className="transition hover:text-amber-300">Library</Link>
            <Link href="/analytics" className="transition hover:text-amber-300">Insights</Link>
            <Link href="/privacy" className="transition hover:text-amber-300">Privacy Policy</Link>
            <Link href="/terms" className="transition hover:text-amber-300">Terms &amp; Conditions</Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/[0.05] pt-5 text-[11px] text-stone-500 sm:flex-row sm:items-center">
          <p>© 2026 Picasso · picasso.zeap.lol</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="underline decoration-white/15 underline-offset-2 transition hover:text-stone-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="underline decoration-white/15 underline-offset-2 transition hover:text-stone-300">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

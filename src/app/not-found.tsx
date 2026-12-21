import Link from "next/link";
import { Feather } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[68vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber-300/90">
        Unwritten Page · 404
      </p>
      <h1 className="mt-3 font-serif text-5xl text-stone-50">
        This chapter doesn&apos;t exist yet.
      </h1>
      <p className="mt-3 text-sm text-stone-400">
        It may have been removed or belongs to another author&apos;s private anthology.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2.5 text-xs font-semibold text-stone-950"
        >
          <Feather className="h-4 w-4" />
          Write Something New
        </Link>
        <Link
          href="/library"
          className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-medium text-stone-200 hover:bg-white/10"
        >
          Back to Library
        </Link>
      </div>
    </div>
  );
}

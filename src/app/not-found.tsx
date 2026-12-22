import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[68vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs tabular-nums text-[#d99a3e]">404</p>
      <h1 className="mt-3 font-serif text-4xl text-[#efe9de] sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#aaa398]">
        This page may have been removed or belongs to another author&apos;s private library.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/studio"
          className="inline-flex h-10 items-center rounded-lg bg-[#efe9de] px-5 text-sm font-medium text-[#161513] transition-colors hover:bg-[#e3dacb]"
        >
          Open studio
        </Link>
        <Link
          href="/library"
          className="inline-flex h-10 items-center rounded-lg border border-[rgba(239,233,222,0.12)] bg-[#1c1a18] px-5 text-sm font-medium text-[#efe9de] transition-colors hover:bg-[#262421]"
        >
          Library
        </Link>
      </div>
    </div>
  );
}

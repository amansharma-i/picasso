"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BookOpen,
  Feather,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import type { SystemCapabilities } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/studio", label: "Studio", icon: Feather },
  { href: "/library", label: "Library", icon: BookOpen },
  { href: "/analytics", label: "Insights", icon: Activity },
];

export function Navbar({ capabilities }: { capabilities: SystemCapabilities }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary navigation"
        className="glass-panel mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.8)] sm:px-5"
      >
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <motion.div whileHover={{ rotate: 12, scale: 1.06 }} transition={{ type: "spring", stiffness: 320, damping: 18 }}>
            <BrandMark className="h-8 w-8 sm:h-9 sm:w-9" />
          </motion.div>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl tracking-wide text-stone-100 sm:text-2xl">
              Picasso
            </span>
            <span className="hidden text-[9px] font-medium uppercase tracking-[0.22em] text-amber-300/80 sm:inline">
              Narrative Studio
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                  active ? "text-amber-100" : "text-stone-400 hover:text-stone-100"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="picasso-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl border border-amber-400/25 bg-amber-400/10"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          {!capabilities.geminiConfigured && (
            <Link
              href="/analytics"
              title="Preview engine active — add GEMINI_API_KEY for live Gemini AI"
              className="rounded-full border border-violet-400/25 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-200 transition hover:border-violet-400/45"
            >
              Preview AI
            </Link>
          )}

          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-2 text-xs font-semibold text-stone-950 shadow-[0_8px_24px_-8px_rgba(245,166,35,0.65)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            New Story
          </Link>

          {status === "authenticated" && session?.user ? (
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 pl-1.5 pr-2.5 py-1">
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name || "Writer avatar"}
                  width={26}
                  height={26}
                  className="rounded-full ring-1 ring-amber-400/40"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-300">
                  {(session.user.name || "P")[0]}
                </div>
              )}
              <span className="max-w-[100px] truncate text-xs font-medium text-stone-200">
                {session.user.name?.split(" ")[0] || "Writer"}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="ml-1 rounded-lg p-1 text-stone-400 transition hover:bg-white/10 hover:text-rose-300"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/auth/signin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-stone-200 transition hover:border-amber-400/35 hover:bg-white/10"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-stone-200 transition hover:bg-white/10 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-panel mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl p-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                      active
                        ? "bg-amber-400/15 text-amber-100"
                        : "text-stone-300 hover:bg-white/5"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              <Link
                href="/studio"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2.5 text-sm font-semibold text-stone-950"
              >
                <Sparkles className="h-4 w-4" />
                Create New Story
              </Link>
              {status === "authenticated" && session?.user ? (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-stone-200"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({session.user.name?.split(" ")[0]})
                </button>
              ) : (
                <Link
                  href="/auth/signin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-stone-200"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in with Google
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

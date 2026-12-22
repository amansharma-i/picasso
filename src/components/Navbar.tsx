"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import type { SystemCapabilities } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/studio", label: "Studio" },
  { href: "/library", label: "Library" },
  { href: "/analytics", label: "Insights" },
];

export function Navbar({ capabilities }: { capabilities: SystemCapabilities }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[rgba(239,233,222,0.08)] bg-[#12110f]">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6"
      >
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-md text-[#efe9de] transition-opacity hover:opacity-85"
          >
            <BrandMark className="h-5 w-5" />
            <span className="font-serif text-[22px] leading-none tracking-[-0.01em]">
              Picasso
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map(({ href, label }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-[#262421] text-[#efe9de]"
                      : "text-[#8a847a] hover:bg-[#1c1a18] hover:text-[#efe9de]"
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {!capabilities.geminiConfigured && (
            <span className="font-mono text-xs text-[#8a847a]">Preview engine</span>
          )}

          {status === "authenticated" && session?.user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                {session.user.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "Writer avatar"}
                    width={24}
                    height={24}
                    className="rounded-full"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#262421] text-xs font-medium text-[#efe9de]">
                    {(session.user.name || "P")[0]}
                  </div>
                )}
                <span className="max-w-[112px] truncate text-sm text-[#aaa398]">
                  {session.user.name?.split(" ")[0] || "Writer"}
                </span>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-lg p-1.5 text-[#8a847a] transition-colors hover:bg-[#1c1a18] hover:text-[#efe9de]"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <Link
              href="/auth/signin"
              className="text-sm text-[#aaa398] transition-colors hover:text-[#efe9de]"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/studio"
            className="inline-flex h-8 items-center rounded-lg bg-[#efe9de] px-3.5 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 hover:bg-[#e3dacb] active:scale-[0.98]"
          >
            New story
          </Link>
        </div>

        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(239,233,222,0.12)] text-[#efe9de] transition-colors hover:bg-[#1c1a18] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[rgba(239,233,222,0.08)] bg-[#12110f] px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map(({ href, label }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-[#262421] text-[#efe9de]"
                        : "text-[#aaa398] hover:bg-[#1c1a18] hover:text-[#efe9de]"
                    )}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 flex flex-col gap-2 border-t border-[rgba(239,233,222,0.08)] pt-3">
              <Link
                href="/studio"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#efe9de] px-4 text-sm font-medium text-[#161513]"
              >
                New story
              </Link>
              {status === "authenticated" && session?.user ? (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[rgba(239,233,222,0.12)] px-4 text-sm text-[#aaa398]"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                  Sign out
                </button>
              ) : (
                <Link
                  href="/auth/signin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[rgba(239,233,222,0.12)] px-4 text-sm text-[#efe9de]"
                >
                  Sign in
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

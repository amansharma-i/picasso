"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BookOpen,
  Database,
  Download,
  GitBranch,
  HardDrive,
  Loader2,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Zap,
} from "lucide-react";
import type { AnalyticsSummary, SystemCapabilities } from "@/lib/types";
import { SpotlightCard } from "@/components/SpotlightCard";
import { formatRelativeDate } from "@/lib/utils";

export function AnalyticsClient({ initialCapabilities }: { initialCapabilities: SystemCapabilities }) {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [capabilities, setCapabilities] = useState<SystemCapabilities>(initialCapabilities);
  const [health, setHealth] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/analytics").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/health").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([analyticsRes, healthRes]) => {
        if (analyticsRes?.analytics) setAnalytics(analyticsRes.analytics);
        if (analyticsRes?.capabilities) setCapabilities(analyticsRes.capabilities);
        if (healthRes?.services) setHealth(healthRes.services);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-amber-300" />
      </div>
    );
  }

  const maxDaily = Math.max(1, ...(analytics?.dailyActivity.map((d) => d.count) || [1]));
  const maxGenre = Math.max(1, ...(analytics?.genreBreakdown.map((g) => g.count) || [1]));

  const kpis = [
    { label: "Stories Forged", value: analytics?.totals.storiesCreated ?? 0, icon: BookOpen, color: "text-amber-300" },
    { label: "Branches Explored", value: analytics?.totals.branchesExplored ?? 0, icon: GitBranch, color: "text-violet-300" },
    { label: "Remixes Crafted", value: analytics?.totals.remixesMade ?? 0, icon: Shuffle, color: "text-cyan-300" },
    { label: "Cache Hits (SQLite)", value: analytics?.totals.cacheHits ?? 0, icon: Zap, color: "text-emerald-300" },
    { label: "Exports Completed", value: analytics?.totals.exportsCompleted ?? 0, icon: Download, color: "text-pink-300" },
    { label: "Drafts Saved", value: analytics?.totals.draftsSaved ?? 0, icon: HardDrive, color: "text-orange-300" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
          SQLite Telemetry
        </p>
        <h1 className="mt-1.5 font-serif text-4xl text-stone-50 sm:text-5xl">
          Studio Insights &amp; System Health
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-400">
          Live diagnostics across SQLite (WAL mode — users, stories, drafts, cache &amp;
          rate limits), Google Gemini AI, Auth.js, and reCAPTCHA v3.
        </p>
      </div>

      {/* Infrastructure Status Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SpotlightCard className="p-5">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-stone-300">
            <Database className="h-4 w-4 text-violet-400" />
            SQLite Database (Primary)
          </div>
          <p className="mt-2 font-mono text-sm text-emerald-300">
            {health?.sqlite || "connected"}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            {analytics?.sqliteStats.walMode ? "WAL Mode" : "Standard"} · {analytics?.sqliteStats.sizeKb ?? 0} KB
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-stone-300">
            <Sparkles className="h-4 w-4 text-amber-300" />
            AI Story Engine
          </div>
          <p className="mt-2 font-mono text-sm text-stone-100">
            {health?.gemini || (capabilities.geminiConfigured ? "ready" : "preview-mode")}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            {capabilities.geminiConfigured ? capabilities.geminiModel : "Add GEMINI_API_KEY for live Gemini"}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-stone-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Auth &amp; reCAPTCHA v3
          </div>
          <p className="mt-2 font-mono text-sm text-stone-100">
            {health?.googleAuth || (capabilities.googleAuthConfigured ? "configured" : "setup-pending")}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            reCAPTCHA v3: {health?.recaptcha || (capabilities.recaptchaConfigured ? "active" : "setup-pending")}
          </p>
        </SpotlightCard>
      </div>

      {/* KPI Strip */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {kpis.map(({ label, value, icon: Icon, color }, idx) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
          >
            <SpotlightCard className="p-4">
              <Icon className={`h-4 w-4 ${color}`} />
              <p className="mt-3 font-serif text-3xl text-stone-50">{value}</p>
              <p className="mt-1 text-[11px] text-stone-400">{label}</p>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="p-6">
          <h2 className="mb-1 flex items-center gap-2 font-serif text-2xl text-stone-100">
            <Activity className="h-5 w-5 text-amber-300" />
            7-Day Creative Pulse
          </h2>
          <p className="mb-6 text-xs text-stone-400">Events recorded inside SQLite analytics</p>

          <div className="flex h-44 items-end gap-2.5">
            {(analytics?.dailyActivity || []).map((day) => {
              const pct = Math.max(8, Math.round((day.count / maxDaily) * 100));
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                  <span className="font-mono text-[10px] text-stone-400">{day.count}</span>
                  <div className="flex h-28 w-full items-end rounded-xl bg-white/[0.04] p-1">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full rounded-lg bg-gradient-to-t from-violet-500/80 to-amber-400"
                    />
                  </div>
                  <span className="font-mono text-[10px] text-stone-500">{day.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6">
          <h2 className="mb-1 font-serif text-2xl text-stone-100">Genre Distribution</h2>
          <p className="mb-6 text-xs text-stone-400">Your most explored literary worlds</p>

          {analytics && analytics.genreBreakdown.length > 0 ? (
            <div className="space-y-3.5">
              {analytics.genreBreakdown.map((item) => (
                <div key={item.genre}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-stone-200">{item.genre}</span>
                    <span className="font-mono text-amber-300">{item.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.round((item.count / maxGenre) * 100)}%` }}
                      transition={{ duration: 0.7 }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-400"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-36 items-center justify-center text-xs text-stone-500">
              Generate a story in the Studio to see your genre signature!
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* SQLite Tables & Event Log */}
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <SpotlightCard className="p-6">
          <h2 className="font-serif text-2xl text-stone-100">SQLite Table Counts</h2>
          <p className="mb-4 font-mono text-[11px] text-stone-500">
            {analytics?.sqliteStats.dbPath || "data/picasso-local.db"}
          </p>
          <div className="space-y-2.5 text-xs">
            {Object.entries(analytics?.sqliteStats.tableCounts || {}).map(([table, count]) => (
              <div
                key={table}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
              >
                <span className="font-mono text-stone-300">{table}</span>
                <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 font-mono text-violet-200">
                  {count} rows
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6">
          <h2 className="mb-4 font-serif text-2xl text-stone-100">Recent Activity Stream</h2>
          {analytics && analytics.recentEvents.length > 0 ? (
            <div className="space-y-2">
              {analytics.recentEvents.slice(0, 8).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-medium text-amber-300">{ev.eventType}</span>
                    {typeof ev.metadata?.title === "string" && (
                      <span className="ml-2 truncate text-stone-300">
                        — {ev.metadata.title}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] text-stone-500">
                    {formatRelativeDate(ev.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-500">No events logged yet.</p>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}

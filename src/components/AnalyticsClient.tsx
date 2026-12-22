"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { AnalyticsSummary, SystemCapabilities } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";

export function AnalyticsClient({
  initialCapabilities,
}: {
  initialCapabilities: SystemCapabilities;
}) {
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
        <Loader2 className="h-5 w-5 animate-spin text-[#8a847a]" strokeWidth={1.5} />
      </div>
    );
  }

  const daily = analytics?.dailyActivity || [];
  const maxDaily = Math.max(1, ...daily.map((d) => d.count));
  const todayKey = daily[daily.length - 1]?.date;
  const maxGenre = Math.max(1, ...(analytics?.genreBreakdown.map((g) => g.count) || [1]));

  const stats = [
    { label: "Stories created", value: analytics?.totals.storiesCreated ?? 0 },
    { label: "Branches explored", value: analytics?.totals.branchesExplored ?? 0 },
    { label: "Remixes created", value: analytics?.totals.remixesMade ?? 0 },
    { label: "Cache hits", value: analytics?.totals.cacheHits ?? 0 },
    { label: "Exports", value: analytics?.totals.exportsCompleted ?? 0 },
    { label: "Saved drafts", value: analytics?.totals.draftsSaved ?? 0 },
  ];

  const services = [
    {
      name: "MongoDB",
      status: health?.mongodb || (capabilities.mongodbConfigured ? "configured" : "unconfigured"),
      ok: health?.mongodb === "connected",
      detail: capabilities.mongodbConfigured ? "Persistent cloud database" : "MONGODB_URI not set",
    },
    {
      name: "AI engine",
      status: health?.gemini || (capabilities.geminiConfigured ? "ready" : "preview-mode"),
      ok: capabilities.geminiConfigured,
      detail: capabilities.geminiConfigured ? capabilities.geminiModel : "GEMINI_API_KEY not set",
    },
    {
      name: "Google OAuth",
      status:
        health?.googleAuth || (capabilities.googleAuthConfigured ? "configured" : "setup-pending"),
      ok: capabilities.googleAuthConfigured,
      detail: capabilities.googleAuthConfigured ? "PKCE + state active" : "Keys not set",
    },
    {
      name: "reCAPTCHA v3",
      status:
        health?.recaptcha || (capabilities.recaptchaConfigured ? "active" : "setup-pending"),
      ok: capabilities.recaptchaConfigured,
      detail: capabilities.recaptchaConfigured ? "Login & register active" : "Keys not set",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 border-b border-[rgba(239,233,222,0.08)] pb-6">
        <p className="font-mono text-xs text-[#8a847a]">Telemetry</p>
        <h1 className="mt-1 font-serif text-4xl tracking-[-0.015em] text-[#efe9de]">
          Insights
        </h1>
      </div>

      {/* Compact stat row — numbers only, no decorative icons */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="surface-card rounded-xl p-5">
            <p className="text-xs text-[#8a847a]">{s.label}</p>
            <p className="mt-2 font-sans text-[28px] font-medium leading-none tabular-nums text-[#efe9de]">
              {s.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Asymmetric main row: dominant 7-day chart + narrow ranked list */}
      <div className="mb-6 grid gap-6 lg:grid-cols-[1.9fr_1fr]">
        <section className="surface-card rounded-xl p-6">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-sm font-medium text-[#efe9de]">Activity, last 7 days</h2>
              <p className="mt-0.5 text-xs text-[#8a847a]">Events recorded in MongoDB</p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#8a847a]">
              Peak {maxDaily}
            </span>
          </div>

          <div className="relative h-64">
            {/* Horizontal muted grid lines */}
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-px w-full bg-[rgba(239,233,222,0.06)]" />
              ))}
            </div>

            <div className="relative flex h-full items-end gap-3">
              {daily.map((day) => {
                const pct = day.count === 0 ? 2 : Math.max(8, Math.round((day.count / maxDaily) * 100));
                const isToday = day.date === todayKey;
                return (
                  <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-[#8a847a]">
                      {day.count}
                    </span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        style={{ height: `${pct}%` }}
                        className={`w-full rounded-t-[4px] transition-colors ${
                          isToday ? "bg-[#d99a3e]" : "bg-[#3a3631]"
                        }`}
                      />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#8a847a]">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="surface-card rounded-xl p-6">
          <h2 className="text-sm font-medium text-[#efe9de]">Top genres</h2>
          <p className="mt-0.5 mb-5 text-xs text-[#8a847a]">Stories and remixes</p>

          {analytics && analytics.genreBreakdown.length > 0 ? (
            <div className="space-y-4">
              {analytics.genreBreakdown.map((item, idx) => (
                <div key={item.genre}>
                  <div className="mb-1.5 flex items-baseline justify-between text-xs">
                    <span className="text-[#efe9de]">{item.genre}</span>
                    <span className="font-mono tabular-nums text-[#8a847a]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-sm bg-[#262421]">
                    <div
                      style={{ width: `${Math.round((item.count / maxGenre) * 100)}%` }}
                      className={`h-full rounded-sm ${
                        idx === 0 ? "bg-[#d99a3e]" : "bg-[#5c564e]"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-xs text-[#8a847a]">
              Create a story in the Studio to see genre distribution.
            </p>
          )}
        </section>
      </div>

      {/* System health table + MongoDB collection counts + Activity log */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-6">
          <section className="surface-card overflow-hidden rounded-xl">
            <div className="border-b border-[rgba(239,233,222,0.08)] px-6 py-4">
              <h2 className="text-sm font-medium text-[#efe9de]">Services</h2>
            </div>
            <div className="divide-y divide-[rgba(239,233,222,0.06)]">
              {services.map((svc) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between gap-4 px-6 py-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        svc.ok ? "bg-[#4cc38a]" : "bg-[#8a847a]"
                      }`}
                    />
                    <span className="text-[#efe9de]">{svc.name}</span>
                  </div>
                  <div className="flex items-center gap-4 text-right font-mono text-[11px] tabular-nums">
                    <span className="hidden text-[#8a847a] sm:inline">{svc.detail}</span>
                    <span className={svc.ok ? "text-[#efe9de]" : "text-[#8a847a]"}>
                      {svc.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card overflow-hidden rounded-xl">
            <div className="flex items-baseline justify-between border-b border-[rgba(239,233,222,0.08)] px-6 py-4">
              <h2 className="text-sm font-medium text-[#efe9de]">Collections</h2>
              <span className="font-mono text-[11px] text-[#8a847a]">
                {analytics?.dbStats.engine || "MongoDB"}
              </span>
            </div>
            <div className="divide-y divide-[rgba(239,233,222,0.06)]">
              {Object.entries(analytics?.dbStats.collectionCounts || {}).map(([table, count]) => (
                <div
                  key={table}
                  className="flex items-center justify-between px-6 py-2.5 font-mono text-xs tabular-nums"
                >
                  <span className="text-[#aaa398]">{table}</span>
                  <span className="text-[#efe9de]">{count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="surface-card overflow-hidden rounded-xl">
          <div className="border-b border-[rgba(239,233,222,0.08)] px-6 py-4">
            <h2 className="text-sm font-medium text-[#efe9de]">Recent events</h2>
          </div>
          {analytics && analytics.recentEvents.length > 0 ? (
            <div className="divide-y divide-[rgba(239,233,222,0.06)]">
              {analytics.recentEvents.slice(0, 12).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-4 px-6 py-3 text-xs"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-mono text-[#d99a3e]">{ev.eventType}</span>
                    {typeof ev.metadata?.title === "string" && (
                      <span className="ml-2 text-[#aaa398]">{ev.metadata.title}</span>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#8a847a]">
                    {formatRelativeDate(ev.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-6 py-10 text-xs text-[#8a847a]">No events recorded yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}

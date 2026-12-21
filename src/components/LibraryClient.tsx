"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Download,
  GitBranch,
  Heart,
  Loader2,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import { GENRES } from "@/lib/validation";
import type { StoryDocument } from "@/lib/types";
import { SpotlightCard } from "@/components/SpotlightCard";
import { RemixModal } from "@/components/RemixModal";
import { useToast } from "@/components/Toast";
import { estimateReadingTime, formatRelativeDate } from "@/lib/utils";

export function LibraryClient({ sampleStories }: { sampleStories: StoryDocument[] }) {
  const { pushToast } = useToast();
  const [stories, setStories] = useState<StoryDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<string>("sqlite");
  const [remixTarget, setRemixTarget] = useState<StoryDocument | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchStories = useCallback(async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (genre !== "All") params.set("genre", genre);
      if (onlyFavs) params.set("favorite", "true");
      if (selectedTag) params.set("tag", selectedTag);

      const res = await fetch(`/api/stories?${params.toString()}`);
      if (res.status === 401) {
        setAuthError("Sign in with Google to view your personal story library.");
        setStories([]);
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load stories.");
      setStories(data.stories || []);
      if (data.storageMode) setStorageMode(data.storageMode);
    } catch (err) {
      pushToast({
        kind: "error",
        title: "Library unavailable",
        description: err instanceof Error ? err.message : "Try refreshing.",
      });
    } finally {
      setLoading(false);
    }
  }, [search, genre, onlyFavs, selectedTag, pushToast]);

  useEffect(() => {
    const t = setTimeout(fetchStories, 180);
    return () => clearTimeout(t);
  }, [fetchStories]);

  const toggleFavorite = async (story: StoryDocument) => {
    const next = !story.isFavorite;
    setStories((prev) =>
      prev.map((s) => (s.id === story.id ? { ...s, isFavorite: next } : s))
    );
    const res = await fetch(`/api/stories/${story.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: next }),
    });
    if (!res.ok) {
      setStories((prev) =>
        prev.map((s) => (s.id === story.id ? { ...s, isFavorite: !next } : s))
      );
      pushToast({ kind: "error", title: "Could not update favorite" });
    }
  };

  const handleDelete = async (story: StoryDocument) => {
    const confirmed = window.confirm(`Delete "${story.title}" permanently?`);
    if (!confirmed) return;

    const res = await fetch(`/api/stories/${story.id}`, { method: "DELETE" });
    if (res.ok) {
      setStories((prev) => prev.filter((s) => s.id !== story.id));
      pushToast({ kind: "success", title: "Story removed", description: story.title });
    } else {
      pushToast({ kind: "error", title: "Delete failed" });
    }
  };

  const allTags = Array.from(new Set(stories.flatMap((s) => s.tags))).slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/90">
            Your Anthology
          </p>
          <h1 className="mt-1.5 font-serif text-4xl text-stone-50 sm:text-5xl">
            Story Library
          </h1>
          <p className="mt-2 text-sm text-stone-400">
            Storage backend:{" "}
            <span className="font-mono text-amber-300">
              {storageMode === "sqlite" ? "SQLite (WAL Mode)" : storageMode}
            </span>
          </p>
        </div>

        <Link
          href="/studio"
          className="inline-flex w-fit items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 shadow-lg transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Craft New Story
        </Link>
      </div>

      {/* Filters Toolbar */}
      <SpotlightCard className="mb-8 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, premises, genres, or tags..."
              className="w-full rounded-xl border border-white/10 bg-[#08070d]/85 py-2.5 pr-4 pl-10 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400/45 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#08070d] px-3 py-2.5 text-xs font-medium text-stone-200 focus:border-amber-400/45 focus:outline-none"
            >
              <option value="All">All Genres</option>
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyFavs((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                onlyFavs
                  ? "border-rose-400/45 bg-rose-500/15 text-rose-200"
                  : "border-white/10 bg-white/[0.03] text-stone-300 hover:bg-white/[0.08]"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${onlyFavs ? "fill-rose-400 text-rose-400" : ""}`} />
              Favorites
            </button>
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.07] pt-3">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                selectedTag === null
                  ? "bg-amber-400/20 text-amber-200"
                  : "bg-white/[0.04] text-stone-400 hover:text-stone-200"
              }`}
            >
              All Tags
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  selectedTag === tag
                    ? "bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/40"
                    : "bg-white/[0.04] text-stone-400 hover:text-stone-200"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </SpotlightCard>

      {/* Personal Stories Grid */}
      {authError ? (
        <SpotlightCard className="mb-12 p-8 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-amber-300" />
          <h2 className="mt-3 font-serif text-2xl text-stone-100">{authError}</h2>
          <Link
            href="/auth/signin"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-stone-900"
          >
            Sign in with Google
          </Link>
        </SpotlightCard>
      ) : loading ? (
        <div className="flex min-h-[200px] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
        </div>
      ) : stories.length === 0 ? (
        <SpotlightCard className="mb-12 p-10 text-center">
          <Sparkles className="mx-auto h-9 w-9 text-amber-300" />
          <h2 className="mt-3 font-serif text-3xl text-stone-100">Your shelves await a spark</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-400">
            Create your first bespoke narrative in the Studio—or remix one of the curated
            anthology stories below.
          </p>
          <Link
            href="/studio"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-violet-500 px-5 py-3 text-sm font-semibold text-stone-950"
          >
            Open Story Studio
            <ArrowRight className="h-4 w-4" />
          </Link>
        </SpotlightCard>
      ) : (
        <div className="mb-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {stories.map((story) => (
              <motion.div
                key={story.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <SpotlightCard
                  glowColor={`${story.coverAccent}26`}
                  className="flex h-full flex-col justify-between p-6"
                >
                  <div>
                    <div className="mb-3.5 flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: `${story.coverAccent}20`,
                          color: story.coverAccent,
                        }}
                      >
                        {story.genre}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleFavorite(story)}
                          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-white/10"
                          aria-label="Toggle favorite"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              story.isFavorite ? "fill-rose-400 text-rose-400" : ""
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => setRemixTarget(story)}
                          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-white/10 hover:text-violet-300"
                          aria-label="Remix story"
                          title="Remix"
                        >
                          <Shuffle className="h-4 w-4" />
                        </button>
                        <a
                          href={`/api/stories/${story.id}/export`}
                          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-white/10 hover:text-amber-300"
                          aria-label="Export Markdown"
                          title="Download Markdown"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                        <button
                          onClick={() => handleDelete(story)}
                          className="rounded-lg p-1.5 text-stone-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                          aria-label="Delete story"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <Link href={`/story/${story.id}`} className="group block">
                      <h3 className="font-serif text-2xl leading-snug text-stone-50 transition group-hover:text-amber-200">
                        {story.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-400">
                        {story.tagline}
                      </p>
                    </Link>

                    {story.tags.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {story.tags.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[10px] text-stone-400"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5 text-[11px] text-stone-400">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <GitBranch className="h-3 w-3 text-violet-300" />
                      {story.chapters.length} ch · {story.totalWordCount}w
                    </span>
                    <span>{formatRelativeDate(story.updatedAt)}</span>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Curated Showcase Section */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
            Curated Showcase
          </p>
          <h2 className="mt-1 font-serif text-3xl text-stone-100">Read &amp; Remix Starters</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {sampleStories.map((story) => (
            <SpotlightCard key={story.id} glowColor={`${story.coverAccent}22`} className="flex flex-col justify-between p-6">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: `${story.coverAccent}20`,
                      color: story.coverAccent,
                    }}
                  >
                    {story.genre}
                  </span>
                  <span className="font-mono text-[10px] text-stone-500">
                    {estimateReadingTime(story.chapters[0]?.content || "")}m read
                  </span>
                </div>
                <Link href={`/story/${story.id}`} className="group block">
                  <h3 className="font-serif text-2xl text-stone-50 transition group-hover:text-amber-200">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-400">{story.tagline}</p>
                </Link>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                <button
                  onClick={() => setRemixTarget(story)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 transition hover:text-violet-200"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Remix
                </button>
                <Link
                  href={`/story/${story.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 transition hover:text-amber-200"
                >
                  Read Story
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      <RemixModal
        story={remixTarget}
        open={Boolean(remixTarget)}
        onClose={() => setRemixTarget(null)}
      />
    </div>
  );
}

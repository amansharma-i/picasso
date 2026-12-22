"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Heart,
  Loader2,
  Plus,
  Search,
  Shuffle,
  Trash2,
} from "lucide-react";
import { GENRES } from "@/lib/validation";
import type { StoryDocument } from "@/lib/types";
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
        setAuthError("Sign in to view your saved stories");
        setStories([]);
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load stories");
      setStories(data.stories || []);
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
      pushToast({ kind: "success", title: "Story deleted", description: story.title });
    } else {
      pushToast({ kind: "error", title: "Delete failed" });
    }
  };

  const allTags = Array.from(new Set(stories.flatMap((s) => s.tags))).slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 border-b border-[rgba(239,233,222,0.08)] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs text-[#8a847a]">Shelf</p>
          <h1 className="mt-1 font-serif text-4xl tracking-[-0.015em] text-[#efe9de]">
            Library
          </h1>
        </div>

        <Link
          href="/studio"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-[#efe9de] px-4 text-sm font-medium text-[#161513] transition-colors hover:bg-[#e3dacb]"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          New story
        </Link>
      </div>

      {/* Filters */}
      <div className="surface-card mb-8 rounded-xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a847a]"
              strokeWidth={1.5}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="h-10 w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] pr-3 pl-9 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="h-10 rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-3 text-xs text-[#efe9de] focus:border-[#d99a3e] focus:outline-none"
            >
              <option value="All">All genres</option>
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyFavs((v) => !v)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                onlyFavs
                  ? "border-[#d99a3e] bg-[rgba(217,154,62,0.12)] text-[#efe9de]"
                  : "border-[rgba(239,233,222,0.1)] bg-[#161513] text-[#aaa398] hover:text-[#efe9de]"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${onlyFavs ? "fill-[#d99a3e] text-[#d99a3e]" : ""}`}
                strokeWidth={1.5}
              />
              Favorites
            </button>
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[rgba(239,233,222,0.08)] pt-3">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                selectedTag === null
                  ? "bg-[#262421] text-[#efe9de]"
                  : "text-[#8a847a] hover:text-[#efe9de]"
              }`}
            >
              All
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  selectedTag === tag
                    ? "bg-[rgba(217,154,62,0.14)] text-[#efe9de]"
                    : "text-[#8a847a] hover:bg-[#262421] hover:text-[#efe9de]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Personal Stories */}
      {authError ? (
        <div className="surface-card mb-14 rounded-xl p-10 text-center">
          <h2 className="font-serif text-2xl text-[#efe9de]">{authError}</h2>
          <p className="mt-2 text-sm text-[#aaa398]">
            Sample stories below are readable without an account.
          </p>
          <Link
            href="/auth/signin"
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#efe9de] px-5 text-sm font-medium text-[#161513] transition-colors hover:bg-[#e3dacb]"
          >
            Sign in
          </Link>
        </div>
      ) : loading ? (
        <div className="flex min-h-[180px] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#8a847a]" strokeWidth={1.5} />
        </div>
      ) : stories.length === 0 ? (
        <div className="surface-card mb-14 rounded-xl p-10 text-center">
          <h2 className="font-serif text-2xl text-[#efe9de]">No stories yet</h2>
          <p className="mt-2 text-sm text-[#aaa398]">
            Draft your first story in the Studio or remix a sample below.
          </p>
          <Link
            href="/studio"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#d99a3e] px-5 text-sm font-medium text-[#161513] transition-colors hover:bg-[#e3aa52]"
          >
            Open studio
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      ) : (
        <div className="mb-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((story) => (
            <div
              key={story.id}
              className="surface-card surface-card-hover flex flex-col justify-between rounded-xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[rgba(239,233,222,0.08)] pb-3">
                  <span className="font-mono text-xs text-[#d99a3e]">{story.genre}</span>
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => toggleFavorite(story)}
                      className="rounded-md p-1.5 text-[#8a847a] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
                      aria-label="Toggle favorite"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          story.isFavorite ? "fill-[#d99a3e] text-[#d99a3e]" : ""
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    <button
                      onClick={() => setRemixTarget(story)}
                      className="rounded-md p-1.5 text-[#8a847a] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
                      aria-label="Remix story"
                      title="Remix"
                    >
                      <Shuffle className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                    <a
                      href={`/api/stories/${story.id}/export`}
                      className="rounded-md p-1.5 text-[#8a847a] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
                      aria-label="Export Markdown"
                      title="Export Markdown"
                    >
                      <Download className="h-4 w-4" strokeWidth={1.5} />
                    </a>
                    <button
                      onClick={() => handleDelete(story)}
                      className="rounded-md p-1.5 text-[#8a847a] transition-colors hover:bg-[#262421] hover:text-[#e5484d]"
                      aria-label="Delete story"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <Link href={`/story/${story.id}`} className="group mt-4 block">
                  <h3 className="font-serif text-2xl leading-snug text-[#efe9de] transition-colors group-hover:text-[#d99a3e]">
                    {story.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#aaa398]">
                    {story.tagline}
                  </p>
                </Link>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[rgba(239,233,222,0.08)] pt-4 font-mono text-[11px] tabular-nums text-[#8a847a]">
                <span>
                  {story.chapters.length} ch · {story.totalWordCount.toLocaleString()} words
                </span>
                <span>{formatRelativeDate(story.updatedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Curated Showcase */}
      <section className="border-t border-[rgba(239,233,222,0.08)] pt-12">
        <div className="mb-8">
          <p className="font-mono text-xs text-[#8a847a]">Anthology</p>
          <h2 className="mt-1 font-serif text-3xl text-[#efe9de]">Sample stories</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {sampleStories.map((story, idx) => (
            <div
              key={story.id}
              className="surface-card surface-card-hover flex flex-col justify-between rounded-xl p-6"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[rgba(239,233,222,0.08)] pb-3 font-mono text-xs tabular-nums">
                  <span className="text-[#d99a3e]">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="text-[#8a847a]">
                    {story.genre} · {estimateReadingTime(story.chapters[0]?.content || "")} min
                  </span>
                </div>
                <Link href={`/story/${story.id}`} className="group mt-4 block">
                  <h3 className="font-serif text-2xl leading-snug text-[#efe9de] transition-colors group-hover:text-[#d99a3e]">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#aaa398]">
                    {story.tagline}
                  </p>
                </Link>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[rgba(239,233,222,0.08)] pt-4 text-xs">
                <button
                  onClick={() => setRemixTarget(story)}
                  className="inline-flex items-center gap-1.5 text-[#aaa398] transition-colors hover:text-[#efe9de]"
                >
                  <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Remix
                </button>
                <Link
                  href={`/story/${story.id}`}
                  className="inline-flex items-center gap-1 font-medium text-[#efe9de] transition-colors hover:text-[#d99a3e]"
                >
                  Read
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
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

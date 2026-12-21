"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Shuffle, Sparkles, X } from "lucide-react";
import { GENRES, POVS, TONES } from "@/lib/validation";
import type { StoryDocument, StoryGenre, StoryPOV, StoryTone } from "@/lib/types";
import { useToast } from "@/components/Toast";

interface RemixModalProps {
  story: StoryDocument | null;
  open: boolean;
  onClose: () => void;
}

export function RemixModal({ story, open, onClose }: RemixModalProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [genre, setGenre] = useState<StoryGenre>(story?.genre || "Fantasy");
  const [tone, setTone] = useState<StoryTone>(story?.tone || "Poetic");
  const [pov, setPov] = useState<StoryPOV>(story?.config.pov || "Third Person Limited");
  const [twistSeed, setTwistSeed] = useState(story?.config.twistSeed || "");
  const [titleHint, setTitleHint] = useState(story ? `${story.title} — Alternate Cut` : "");
  const [loading, setLoading] = useState(false);

  const handleRemix = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!story) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/stories/${story.id}/remix`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          genre,
          tone,
          pov,
          twistSeed,
          titleHint,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to remix story.");
      }

      pushToast({
        kind: "success",
        title: "Remix forged!",
        description: `"${data.story.title}" is now in your library.`,
      });
      onClose();
      router.push(`/story/${data.story.id}?fresh=1`);
    } catch (err) {
      pushToast({
        kind: "error",
        title: "Remix failed",
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && story && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-lg rounded-3xl p-6 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                  <Shuffle className="h-3.5 w-3.5" />
                  Story Remix
                </div>
                <h2 className="font-serif text-2xl text-stone-50">
                  Reimagine &ldquo;{story.title}&rdquo;
                </h2>
              </div>
              <button
                onClick={onClose}
                className="rounded-xl p-1.5 text-stone-400 transition hover:bg-white/10 hover:text-stone-100"
                aria-label="Close remix modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRemix} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
                  New Title Inspiration
                </label>
                <input
                  value={titleHint}
                  onChange={(e) => setTitleHint(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#08070d] px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-300">Genre</label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value as StoryGenre)}
                    className="w-full rounded-xl border border-white/10 bg-[#08070d] px-3 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-300">Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as StoryTone)}
                    className="w-full rounded-xl border border-white/10 bg-[#08070d] px-3 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
                  Point of View
                </label>
                <select
                  value={pov}
                  onChange={(e) => setPov(e.target.value as StoryPOV)}
                  className="w-full rounded-xl border border-white/10 bg-[#08070d] px-3 py-2.5 text-sm text-stone-100 focus:border-amber-400/45 focus:outline-none"
                >
                  {POVS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
                  New Plot Twist Seed
                </label>
                <textarea
                  rows={2}
                  value={twistSeed}
                  onChange={(e) => setTwistSeed(e.target.value)}
                  placeholder="What unexpected shift flips the premise?"
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#08070d] px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-400/45 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-medium text-stone-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-violet-500 px-5 py-2.5 text-xs font-semibold text-stone-950 transition hover:brightness-110 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Remixing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Forge Remix
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

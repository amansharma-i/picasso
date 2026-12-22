"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";
import { GENRES, POVS, TONES } from "@/lib/validation";
import type { StoryDocument, StoryGenre, StoryPOV, StoryTone } from "@/lib/types";
import { useToast } from "@/components/Toast";

interface RemixModalProps {
  story: StoryDocument | null;
  open: boolean;
  onClose: () => void;
}

const FIELD_CLASS =
  "w-full rounded-lg border border-[rgba(239,233,222,0.1)] bg-[#161513] px-3 py-2 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#d99a3e] focus:outline-none";

export function RemixModal({ story, open, onClose }: RemixModalProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [genre, setGenre] = useState<StoryGenre>(story?.genre || "Fantasy");
  const [tone, setTone] = useState<StoryTone>(story?.tone || "Poetic");
  const [pov, setPov] = useState<StoryPOV>(story?.config.pov || "Third Person Limited");
  const [twistSeed, setTwistSeed] = useState(story?.config.twistSeed || "");
  const [titleHint, setTitleHint] = useState(story ? `${story.title} — Alternate` : "");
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
        throw new Error(data.error || "Failed to remix story");
      }

      pushToast({
        kind: "success",
        title: "Remix created",
        description: data.story.title,
      });
      onClose();
      router.push(`/story/${data.story.id}?fresh=1`);
    } catch (err) {
      pushToast({
        kind: "error",
        title: "Remix failed",
        description: err instanceof Error ? err.message : "Try again.",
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
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-md rounded-2xl p-6 shadow-[0_16px_48px_rgba(0,0,0,0.55)]"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#8a847a]">Story remix</p>
                <h2 className="mt-1 font-serif text-2xl text-[#efe9de]">{story.title}</h2>
              </div>
              <button
                onClick={onClose}
                className="rounded-md p-1.5 text-[#8a847a] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
                aria-label="Close remix modal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleRemix} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-[#aaa398]">Title</label>
                <input
                  value={titleHint}
                  onChange={(e) => setTitleHint(e.target.value)}
                  className={FIELD_CLASS}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-[#aaa398]">Genre</label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value as StoryGenre)}
                    className={FIELD_CLASS}
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#aaa398]">Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as StoryTone)}
                    className={FIELD_CLASS}
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-[#aaa398]">Point of view</label>
                <select
                  value={pov}
                  onChange={(e) => setPov(e.target.value as StoryPOV)}
                  className={FIELD_CLASS}
                >
                  {POVS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-[#aaa398]">
                  Plot twist seed
                </label>
                <textarea
                  rows={2}
                  value={twistSeed}
                  onChange={(e) => setTwistSeed(e.target.value)}
                  placeholder="Optional shift to change the arc"
                  className={`${FIELD_CLASS} resize-none`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 items-center rounded-lg border border-[rgba(239,233,222,0.12)] px-4 text-xs font-medium text-[#aaa398] transition-colors hover:bg-[#262421] hover:text-[#efe9de]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#d99a3e] px-4 text-xs font-medium text-[#161513] transition-colors hover:bg-[#e3aa52] disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />}
                  {loading ? "Remixing" : "Create remix"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

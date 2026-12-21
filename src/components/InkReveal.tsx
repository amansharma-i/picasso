"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

interface InkRevealProps {
  text: string;
  animate?: boolean;
  onComplete?: () => void;
}

/**
 * Splits prose into paragraphs and softly reveals them when freshly generated.
 * Falls back instantly to crisp static text for previously saved chapters.
 */
export function InkReveal({ text, animate = false, onComplete }: InkRevealProps) {
  const paragraphs = useMemo(
    () =>
      text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    [text]
  );

  const [revealedCount, setRevealedCount] = useState(animate ? 1 : paragraphs.length);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!animate) return;
    let current = 1;
    const interval = setInterval(() => {
      if (current >= paragraphs.length) {
        clearInterval(interval);
        onCompleteRef.current?.();
        return;
      }
      current += 1;
      setRevealedCount(current);
    }, 340);
    return () => clearInterval(interval);
  }, [animate, paragraphs.length, text]);

  const visibleCount = animate ? Math.min(revealedCount, paragraphs.length) : paragraphs.length;

  return (
    <div className="prose-picasso font-serif text-[1.16rem] sm:text-[1.28rem]">
      {paragraphs.slice(0, visibleCount).map((paragraph, idx) => (
        <motion.p
          key={`${idx}-${paragraph.slice(0, 18)}`}
          initial={animate ? { opacity: 0, y: 12, filter: "blur(4px)" } : false}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          {paragraph}
        </motion.p>
      ))}
    </div>
  );
}

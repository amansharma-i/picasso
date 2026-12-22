"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

interface InkRevealProps {
  text: string;
  animate?: boolean;
  onComplete?: () => void;
}

/**
 * Progressively reveals newly generated paragraphs with a quiet fade and rise.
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
    }, 300);
    return () => clearInterval(interval);
  }, [animate, paragraphs.length, text]);

  const visibleCount = animate ? Math.min(revealedCount, paragraphs.length) : paragraphs.length;

  return (
    <div className="prose-picasso font-serif text-[1.22rem] sm:text-[1.32rem]">
      {paragraphs.slice(0, visibleCount).map((paragraph, idx) => (
        <motion.p
          key={`${idx}-${paragraph.slice(0, 18)}`}
          initial={animate ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          {paragraph}
        </motion.p>
      ))}
    </div>
  );
}

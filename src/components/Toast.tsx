"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: string;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setItems((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed right-4 bottom-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 30, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="glass-panel pointer-events-auto flex items-start gap-3 rounded-2xl p-4 shadow-2xl"
            >
              {item.kind === "success" && (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              )}
              {item.kind === "error" && (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              )}
              {item.kind === "info" && (
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-stone-100">{item.title}</p>
                {item.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-400">{item.description}</p>
                )}
              </div>
              <button
                onClick={() => dismiss(item.id)}
                className="rounded-lg p-1 text-stone-500 transition hover:bg-white/5 hover:text-stone-200"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

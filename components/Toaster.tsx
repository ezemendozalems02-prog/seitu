"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useStore } from "@/hooks/useStore";

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 px-4"
      style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.9rem)" }}
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = t.tone === "success" ? CheckCircle2 : t.tone === "warning" ? AlertCircle : Info;
          const color = t.tone === "success" ? "text-wa" : t.tone === "warning" ? "text-gold" : "text-beige";
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-choco-dark py-3 pl-3.5 pr-2 shadow-[0_18px_40px_-12px_rgba(53,23,15,0.9)]"
              role="status"
            >
              <Icon size={19} className={`shrink-0 ${color}`} />
              <p className="flex-1 text-[0.82rem] font-medium leading-snug text-cream">{t.message}</p>
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action?.onClick();
                    dismissToast(t.id);
                  }}
                  className="shrink-0 rounded-full bg-cream px-3 py-1.5 text-[0.72rem] font-bold text-choco"
                >
                  {t.action.label}
                </button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

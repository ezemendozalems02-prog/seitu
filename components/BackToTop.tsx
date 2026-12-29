"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useStore } from "@/hooks/useStore";
import { useScrollY } from "@/hooks/useUi";

export function BackToTop() {
  const y = useScrollY();
  const { cartOpen, order } = useStore();
  const show = y > 900 && !cartOpen && !order;

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-warm text-choco shadow-lg ring-1 ring-choco/10 md:right-6"
          style={{ bottom: "calc(max(1rem, env(safe-area-inset-bottom)) + 4.5rem)" }}
          aria-label="Volver arriba"
        >
          <ArrowUp size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { useEscape, useLockBody, useMediaQuery } from "@/hooks/useUi";

/**
 * Panel adaptable:
 *  - mobile: drawer inferior (bottom sheet)
 *  - desktop: panel lateral ("side") o modal centrado ("center")
 */
export function Sheet({
  open,
  onClose,
  label,
  desktop = "side",
  instanceKey = 0,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  desktop?: "side" | "center";
  /** cambia en cada apertura para montar un panel nuevo */
  instanceKey?: number;
  children: ReactNode;
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  useLockBody(open);
  useEscape(open, onClose);

  const variants = !isDesktop
    ? { hidden: { y: "100%" }, shown: { y: 0 } }
    : desktop === "side"
      ? { hidden: { x: "100%" }, shown: { x: 0 } }
      : { hidden: { opacity: 0, scale: 0.96, y: 16 }, shown: { opacity: 1, scale: 1, y: 0 } };

  const panelClass = !isDesktop
    ? "inset-x-0 bottom-0 h-[94svh] rounded-t-[1.75rem]"
    : desktop === "side"
      ? "right-0 top-0 h-full w-[460px] rounded-l-[1.75rem]"
      : "left-1/2 top-1/2 h-[min(86vh,780px)] w-[min(92vw,720px)] -translate-x-1/2 -translate-y-1/2 rounded-[1.75rem]";

  return (
    <AnimatePresence>
      {open && (
        <div key={`sheet-${instanceKey}`} className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={label}>
          <motion.div
            className="absolute inset-0 bg-choco-dark/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <div className={`pointer-events-none absolute ${panelClass}`}>
            <motion.div
              className="pointer-events-auto relative flex h-full w-full flex-col overflow-hidden rounded-[inherit] bg-warm shadow-[0_-20px_80px_-20px_rgba(53,23,15,0.7)]"
              variants={variants}
              initial="hidden"
              animate="shown"
              exit="hidden"
              transition={{ type: "spring", stiffness: 340, damping: 36, mass: 0.9 }}
            >
              {!isDesktop && <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-choco/20" />}
              {children}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

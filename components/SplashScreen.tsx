"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";

const KEY = "sei-tu-virreyes:splash";

/** Entrada breve con el logo. Se muestra una vez por sesión. */
export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(KEY) === "1";
      window.sessionStorage.setItem(KEY, "1");
    } catch {
      /* ignorar */
    }
    const t = window.setTimeout(() => setVisible(false), seen ? 0 : 800);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-choco"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          aria-hidden="true"
        >
          <Logo height={180} tone="light" className="items-center" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

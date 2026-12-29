"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useStore } from "@/hooks/useStore";
import { formatPrice, plural } from "@/lib/format";

/** Botón flotante del carrito: siempre accesible. En mobile muestra cantidad y total. */
export function FloatingCart() {
  const { count, subtotal, openCart, cartOpen, order, hydrated, bump } = useStore();
  const hidden = cartOpen || !!order || !hydrated;
  const hasItems = count > 0;

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-end px-4 md:px-6"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          {hasItems ? (
            <motion.button
              key={`pill-${bump}`}
              type="button"
              onClick={openCart}
              initial={{ scale: 0.96 }}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 0.4 }}
              className="pointer-events-auto flex h-14 w-full items-center gap-3 rounded-full bg-choco pl-2 pr-5 text-cream shadow-[0_18px_40px_-12px_rgba(53,23,15,0.8)] ring-1 ring-cream/25 md:w-auto"
              aria-label="Ver pedido"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/15">
                <ShoppingBag size={18} />
              </span>
              <span className="min-w-0 flex-1 truncate text-left text-sm font-bold">
                Ver pedido
                <span className="ml-1.5 font-medium text-beige">
                  · {count} {plural(count, "producto", "productos")}
                </span>
              </span>
              <span className="shrink-0 text-lg font-bold tabular-nums">{formatPrice(subtotal)}</span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={openCart}
              className="pointer-events-auto hidden h-14 w-14 items-center justify-center rounded-full bg-choco text-cream shadow-xl ring-1 ring-cream/25 md:flex"
              aria-label="Ver pedido"
            >
              <ShoppingBag size={20} strokeWidth={1.7} />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

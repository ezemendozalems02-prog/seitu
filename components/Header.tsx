"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { CartButton } from "@/components/CartButton";
import { Logo } from "@/components/Logo";
import { scrollToId, useScrollY } from "@/hooks/useUi";

const links = [
  { id: "club", label: "Club" },
  { id: "carta", label: "Carta" },
  { id: "delivery", label: "Delivery" },
  { id: "promociones", label: "Promos" },
  { id: "opciones", label: "Opciones" },
  { id: "nosotros", label: "Nosotros" },
  { id: "resenas", label: "Reseñas" },
];

export function Header() {
  const y = useScrollY();
  const [menuOpen, setMenuOpen] = useState(false);
  const solid = y > 120 || menuOpen;

  const go = (id: string) => {
    setMenuOpen(false);
    if (id === "club") window.location.assign("/club");
    else scrollToId(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${
        solid ? "border-choco/10 bg-warm" : "border-transparent"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={`text-left transition-opacity duration-300 ${solid ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-label="Volver al inicio"
          tabIndex={solid ? 0 : -1}
        >
          <Logo height={52} />
        </button>

        <div className="flex items-center gap-2">
          <nav className={`mr-2 hidden items-center ${solid ? "xl:flex" : ""}`} aria-label="Secciones">
            {links.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => go(l.id)}
                className="rounded-full px-3 py-2 text-[0.92rem] font-medium text-choco transition hover:bg-beige/50"
              >
                {l.label}
              </button>
            ))}
          </nav>
          <CartButton />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className={`h-11 w-11 items-center justify-center rounded-full bg-warm text-choco shadow-[0_6px_18px_-8px_rgba(53,23,15,0.6)] xl:hidden ${solid ? "inline-flex" : "hidden"}`}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full border-b border-choco/10 bg-warm px-4 pb-5 pt-1 shadow-xl xl:hidden"
            aria-label="Secciones"
          >
            <ul className="mx-auto max-w-6xl divide-y divide-choco/10">
              {links.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => go(l.id)}
                    className="w-full py-3.5 text-left font-display text-xl font-semibold text-choco"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

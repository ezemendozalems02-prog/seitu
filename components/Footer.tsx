"use client";

import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { Logo } from "@/components/Logo";
import { brand } from "@/data/brand";
import { DEMO_PRICES } from "@/data/config";
import { scrollToId } from "@/hooks/useUi";
import { inquiryUrl } from "@/lib/order";

const sections = [
  { id: "carta", label: "Carta" },
  { id: "delivery", label: "Delivery" },
  { id: "promociones", label: "Promociones" },
];

const linkClass = "inline-flex min-h-11 items-center gap-2.5 text-beige transition hover:text-cream";

export function Footer() {
  return (
    <footer className="bg-choco-dark pb-32 pt-14 text-cream md:pb-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo height={112} tone="light" />
            <p className="mt-4 text-sm font-semibold uppercase">{brand.tagline}</p>
            <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block max-w-xs leading-relaxed text-beige transition hover:text-cream">
              {brand.address}
            </a>
          </div>
          <nav className="flex flex-col items-start" aria-label="Accesos rápidos">
            {sections.map((s) => (
              <button key={s.id} type="button" onClick={() => scrollToId(s.id)} className={linkClass}>
                {s.label}
              </button>
            ))}
          </nav>
          <div className="flex flex-col items-start">
            <a href={brand.instagram.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <InstagramIcon size={18} /> Instagram
            </a>
            <a href={inquiryUrl()} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <WhatsAppIcon size={18} /> WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-12 border-t border-cream/15 pt-6">
          <p className="text-balance font-display text-lg uppercase leading-snug sm:text-xl">
            {brand.name} — {brand.closing}
          </p>
          <p className="mt-3 text-[0.82rem] text-beige/80">
            © {new Date().getFullYear()} {brand.fullName}. Fotos ilustrativas.
            {DEMO_PRICES && " Precios de demostración."}
          </p>
        </div>
      </div>
    </footer>
  );
}

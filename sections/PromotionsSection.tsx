"use client";

import { Plus } from "lucide-react";
import { DemoBadge } from "@/components/DemoBadge";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { SmartImage } from "@/components/SmartImage";
import { promotions } from "@/data/promotions";
import { useStore } from "@/hooks/useStore";
import { formatPrice } from "@/lib/format";

const tones = [
  { box: "bg-cream text-choco", text: "text-mist", button: "bg-choco text-cream hover:bg-choco-dark" },
  { box: "bg-beige text-choco-dark", text: "text-choco", button: "bg-choco text-cream hover:bg-choco-dark" },
  { box: "bg-beige text-choco-dark", text: "text-choco", button: "bg-choco text-cream hover:bg-choco-dark" },
  { box: "bg-cream text-choco", text: "text-mist", button: "bg-choco text-cream hover:bg-choco-dark" },
];

export function PromotionsSection() {
  const { openOrder } = useStore();

  return (
    <section id="promociones" className="bg-choco py-14 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading tone="light" title="Promos para disfrutar más." description="Combos para la mesa familiar, el finde o una sobremesa entre amigos." />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {promotions.map((promo, i) => {
            const tone = tones[i % tones.length];
            return (
              <Reveal key={promo.id}>
                <article className={`group flex h-full flex-col overflow-hidden rounded-[1.5rem] lg:flex-row ${tone.box}`}>
                  <div className="relative lg:w-[42%] lg:shrink-0">
                    <SmartImage
                      image={promo.image}
                      alt={`Foto ilustrativa: ${promo.title}`}
                      width={720}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="aspect-[16/9] lg:aspect-auto lg:h-full"
                      imgClassName="group-hover:scale-[1.04]"
                    />
                    {promo.badge && (
                      <span className="absolute left-3 top-3 rounded-full bg-choco px-3 py-1 text-[0.78rem] font-semibold text-cream">{promo.badge}</span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-balance font-display text-[1.7rem] font-semibold leading-tight">{promo.title}</h3>
                    <p className={`mt-1.5 text-[0.95rem] leading-snug ${tone.text}`}>{promo.description}</p>
                    <ul className="mt-3 flex-1 space-y-0.5 text-[0.92rem] font-medium">
                      {promo.includes.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <p className="text-xl font-bold tabular-nums">
                        {promo.regularPrice && promo.regularPrice > promo.price && (
                          <span className="block text-sm font-medium line-through opacity-70">{formatPrice(promo.regularPrice)}</span>
                        )}
                        {formatPrice(promo.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() => openOrder({ kind: "promo", id: promo.id })}
                        className={`inline-flex h-12 items-center gap-2 rounded-full px-5 text-[0.9rem] font-semibold transition-colors duration-300 active:scale-[0.98] ${tone.button}`}
                        aria-label={`Elegir gustos y agregar ${promo.title}`}
                      >
                        <Plus size={17} /> Agregar
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
        <DemoBadge className="mt-5 text-beige" />
      </div>
    </section>
  );
}

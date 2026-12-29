"use client";

import { Check, Plus } from "lucide-react";
import { SmartImage } from "@/components/SmartImage";
import { categories } from "@/data/flavors";
import type { Flavor } from "@/lib/types";

interface FlavorCardProps {
  flavor: Flavor;
  /** ya está en algún producto del carrito */
  inCart: boolean;
  onAdd: (f: Flavor) => void;
}

/** Tarjeta estándar de sabor. */
export function FlavorCard({ flavor, inCart, onAdd }: FlavorCardProps) {
  const cat = categories.find((c) => c.id === flavor.category);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] card">
      <div className="relative">
        <SmartImage
          image={flavor.image}
          alt={`Foto ilustrativa: ${flavor.name}`}
          width={420}
          ratio={0.8}
          sizes="(max-width: 768px) 50vw, 25vw"
          className="aspect-[5/4]"
          imgClassName="group-hover:scale-[1.05]"
        />
        {inCart && <InCart />}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h4 className="font-display text-[1.08rem] font-semibold leading-[1.15] text-choco sm:text-[1.3rem]">{flavor.name}</h4>
        <p className="mt-1 text-[0.75rem] font-medium text-caramel-deep">{cat?.short}</p>
        <p className="mt-1.5 flex-1 text-[0.82rem] leading-snug text-mist sm:text-[0.9rem]">{flavor.description}</p>
        <button
          type="button"
          onClick={() => onAdd(flavor)}
          className="mt-3 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-beige/55 text-[0.85rem] font-semibold text-choco transition-colors duration-300 hover:bg-choco hover:text-cream active:scale-[0.97]"
          aria-label={`Agregar ${flavor.name} al pedido`}
        >
          <Plus size={16} strokeWidth={2.2} /> Agregar
        </button>
      </div>
    </article>
  );
}

/** Tarjeta de mayor presencia para la categoría Especiales. */
export function FeaturedFlavorCard({ flavor, inCart, onAdd, large }: FlavorCardProps & { large?: boolean }) {
  return (
    <article className="group relative isolate h-full overflow-hidden rounded-[1.5rem] bg-choco-dark">
      <SmartImage
        image={flavor.image}
        alt={`Foto ilustrativa: ${flavor.name}`}
        width={large ? 900 : 520}
        ratio={1}
        sizes={large ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
        className={`!absolute inset-x-0 top-0 -z-10 ${large ? "h-[88%]" : "h-[66%]"}`}
        imgClassName="group-hover:scale-[1.04]"
      />
      <div
        className={`absolute inset-0 -z-10 bg-gradient-to-t from-choco-dark to-transparent ${
          large ? "from-15% via-choco-dark/60 via-40% to-70%" : "from-35% to-65%"
        }`}
      />
      {inCart && <InCart />}
      <div className={`flex h-full flex-col justify-end ${large ? "min-h-[21rem] p-5 sm:p-8" : "min-h-[18.5rem] md:min-h-[21rem] p-3.5 sm:p-5"}`}>
        <h4 className={`font-display font-semibold leading-[1.1] text-cream ${large ? "text-[2.1rem] sm:text-5xl" : "text-[1.25rem] sm:text-2xl"}`}>
          {flavor.name}
        </h4>
        <p className={`mt-1.5 leading-snug text-beige ${large ? "text-base" : "text-[0.82rem] sm:text-[0.9rem]"}`}>{flavor.description}</p>
        <button
          type="button"
          onClick={() => onAdd(flavor)}
          className={`mt-3.5 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-cream text-[0.85rem] font-semibold text-choco transition-colors duration-300 hover:bg-beige active:scale-[0.97] ${large ? "self-start px-6" : ""}`}
          aria-label={`Agregar ${flavor.name} al pedido`}
        >
          <Plus size={16} strokeWidth={2.2} /> Agregar
        </button>
      </div>
    </article>
  );
}

function InCart() {
  return (
    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-choco py-1 pl-2 pr-2.5 text-[0.72rem] font-semibold text-cream shadow-md">
      <Check size={13} strokeWidth={3} /> En tu pedido
    </span>
  );
}

"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { FeaturedFlavorCard, FlavorCard } from "@/components/FlavorCard";
import { SectionHeading } from "@/components/SectionHeading";
import { categories, flavors } from "@/data/flavors";
import { useStore } from "@/hooks/useStore";
import { scrollToId } from "@/hooks/useUi";
import { normalize } from "@/lib/format";
import type { Flavor, FlavorCategory } from "@/lib/types";

type Filter = "todos" | FlavorCategory;

const chips: { id: Filter; label: string }[] = [
  { id: "todos", label: "Todos" },
  ...categories.map((c) => ({ id: c.id, label: c.short })),
];

export function MenuSection() {
  const { openOrder, items } = useStore();
  const [filter, setFilter] = useState<Filter>("todos");
  const [query, setQuery] = useState("");

  const inCart = useMemo(() => new Set(items.flatMap((i) => i.flavors)), [items]);
  const q = normalize(query);

  const groups = useMemo(
    () =>
      categories
        .filter((c) => filter === "todos" || c.id === filter)
        .map((c) => ({
          ...c,
          items: flavors.filter((f) => f.category === c.id && (!q || normalize(f.name).includes(q))),
        }))
        .filter((g) => g.items.length > 0),
    [filter, q],
  );

  const onAdd = (f: Flavor) => openOrder({ kind: "choose", preset: [f.id] });

  const pick = (id: Filter) => {
    setFilter(id);
    // Si el usuario ya bajó por la lista, lo lleva al comienzo de los resultados.
    const top = document.getElementById("sabores")?.getBoundingClientRect().top ?? 0;
    if (top < 0) scrollToId("sabores");
  };

  return (
    <section id="carta" className="bg-cream py-14 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading title="Nuestros sabores" description="Tocá un sabor, elegí la presentación y sumalo a tu pedido." />
      </div>

      {/* Buscador + filtros */}
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 border-y border-choco/10 bg-cream py-3">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 sm:px-6 md:flex-row-reverse md:items-center md:justify-between">
          <label className="relative block w-full md:max-w-xs">
            <span className="sr-only">Buscar sabores</span>
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mist" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar un sabor"
              className="field !rounded-full !py-2.5 !pl-11 !pr-12"
              enterKeyHint="search"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-mist hover:text-choco"
                aria-label="Borrar búsqueda"
              >
                <X size={17} />
              </button>
            )}
          </label>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="group" aria-label="Filtrar por categoría">
            {chips.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={filter === c.id}
                onClick={() => pick(c.id)}
                className={`h-10 shrink-0 rounded-full px-4 text-[0.88rem] font-semibold transition-colors ${
                  filter === c.id ? "bg-choco text-cream" : "bg-beige/45 text-choco hover:bg-beige"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div id="sabores" className="mx-auto max-w-6xl scroll-mt-48 px-4 pt-8 sm:px-6 sm:pt-12 md:scroll-mt-32">
        {groups.length === 0 ? (
          <div className="max-w-md py-10">
            <p className="font-display text-2xl font-semibold text-choco">No encontramos ese sabor</p>
            <p className="mt-2 text-mist">Probá con otra palabra o mirá la carta completa.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("todos");
              }}
              className="mt-5 h-12 rounded-full bg-choco px-6 text-sm font-semibold text-cream"
            >
              Ver todos los sabores
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-12 sm:gap-16">
            {groups.map((g) => (
              <div key={g.id}>
                <h3 className="mb-4 font-display text-[1.6rem] font-semibold leading-tight text-choco sm:mb-6 sm:text-4xl">{g.label}</h3>
                {g.id === "especiales" ? (
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4">
                    {g.items.map((f, i) => {
                      const large = i === 0 && g.items.length === 5;
                      return (
                        <div key={f.id} className={large ? "col-span-2 md:row-span-2" : ""}>
                          <FeaturedFlavorCard flavor={f} inCart={inCart.has(f.id)} onAdd={onAdd} large={large} />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {g.items.map((f) => (
                      <FlavorCard key={f.id} flavor={f} inCart={inCart.has(f.id)} onAdd={onAdd} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

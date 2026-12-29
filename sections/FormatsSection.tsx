"use client";

import { Bike, Plus, Store } from "lucide-react";
import { DemoBadge } from "@/components/DemoBadge";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { SmartImage } from "@/components/SmartImage";
import { brand } from "@/data/brand";
import { delivery } from "@/data/config";
import { presentations } from "@/data/products";
import { useStore } from "@/hooks/useStore";
import { formatPrice, plural } from "@/lib/format";

export function FormatsSection() {
  const { openOrder, setMode, mode } = useStore();

  const modes = [
    {
      id: "delivery" as const,
      icon: Bike,
      title: "Delivery",
      text: [
        delivery.fee === null
          ? "El costo de envío se confirma por WhatsApp."
          : delivery.fee === 0
            ? "Envío sin cargo."
            : `Envío ${formatPrice(delivery.fee)}.`,
        delivery.eta,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      id: "pickup" as const,
      icon: Store,
      title: "Retiro por el local",
      text: [brand.address, delivery.pickupEta].filter(Boolean).join(" · "),
    },
  ];

  return (
    <section id="delivery" className="py-14 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          title="Armá tu combinación favorita"
          description="Elegí el tamaño, sumá tus gustos y mandanos el pedido por WhatsApp."
        />

        {/* Modalidad */}
        <div className="mb-6 grid grid-cols-1 gap-2.5 sm:mb-8 sm:grid-cols-2 sm:gap-4" role="group" aria-label="Modalidad de entrega">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`flex items-center gap-4 rounded-[1.25rem] border p-4 text-left transition-colors ${
                mode === m.id ? "border-choco bg-cream" : "border-choco/15 bg-white hover:border-caramel/60"
              }`}
            >
              <m.icon size={24} strokeWidth={1.6} className="shrink-0 text-choco" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-choco">{m.title}</span>
                <span className="mt-0.5 block text-[0.88rem] leading-snug text-mist">{m.text}</span>
              </span>
              <span className={`h-5 w-5 shrink-0 rounded-full border-2 ${mode === m.id ? "border-choco bg-choco shadow-[inset_0_0_0_3px_#fff4e6]" : "border-choco/30"}`} />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-6">
          {presentations.map((p, i) => (
            <Reveal key={p.id} className={i < 3 ? "md:col-span-2" : "md:col-span-3"}>
              <article className={`group flex h-full overflow-hidden rounded-[1.4rem] card ${i < 3 ? "md:flex-col" : ""}`}>
                <SmartImage
                  image={p.image}
                  alt={`Foto ilustrativa: ${p.name} de helado`}
                  width={600}
                  ratio={0.9}
                  sizes="(max-width: 768px) 38vw, 33vw"
                  className={`w-[38%] shrink-0 ${i < 3 ? "md:aspect-[4/3] md:w-full" : ""}`}
                  imgClassName="group-hover:scale-[1.04]"
                />
                <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-display text-[1.6rem] font-semibold leading-tight text-choco sm:text-3xl">{p.name}</h3>
                    <p className="text-lg font-bold tabular-nums text-choco">{formatPrice(p.price)}</p>
                  </div>
                  <p className="mt-1.5 flex-1 text-[0.9rem] leading-snug text-mist">
                    {p.description}{" "}
                    <span className="font-semibold text-caramel-deep">
                      Hasta {p.maxFlavors} {plural(p.maxFlavors, "gusto", "gustos")}.
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => openOrder({ kind: "presentation", id: p.id })}
                    className="mt-3.5 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-choco px-5 text-[0.9rem] font-semibold text-cream transition-colors duration-300 hover:bg-choco-dark active:scale-[0.98]"
                    aria-label={`Elegir gustos y agregar ${p.name}`}
                  >
                    <Plus size={17} /> Agregar
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <DemoBadge className="mt-5 text-mist" />
      </div>
    </section>
  );
}

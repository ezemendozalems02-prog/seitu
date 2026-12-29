import { PRICES } from "@/data/config";
import type { Promotion } from "@/lib/types";

/**
 * PROMOCIONES Y COMBOS — ejemplos editables, no son promociones oficiales.
 * Opcionales: `badge` (etiqueta) y `regularPrice` (muestra el precio anterior tachado).
 */
export const promotions: Promotion[] = [
  {
    id: "combo-familiar",
    title: "Combo familiar",
    description: "Helado para toda la mesa, con gustos para cada uno.",
    includes: ["1 kg + 1/2 kg de helado", "Hasta 7 gustos en total"],
    price: PRICES.promoFamiliar,
    maxFlavors: 7,
    image: "1567206563064-6f60f40a2b57",
  },
  {
    id: "promo-finde",
    title: "Promo de fin de semana",
    description: "El plan ideal para el sábado o el domingo.",
    includes: ["1 kg de helado", "2 cucuruchos", "Hasta 4 gustos en total"],
    price: PRICES.promoFinde,
    maxFlavors: 4,
    image: "1629385701021-fcd568a743e8",
  },
  {
    id: "dos-medios",
    title: "Dos potes de medio kilo",
    description: "Uno para cada bando: nadie negocia sus gustos.",
    includes: ["2 potes de 1/2 kg", "Hasta 6 gustos en total"],
    price: PRICES.promoDosMedios,
    maxFlavors: 6,
    image: "1764337008605-44abfb0f3816",
  },
  {
    id: "especial-compartir",
    title: "Especial para compartir",
    description: "Una sobremesa dulce, de a dos o de a tres.",
    includes: ["1/2 kg de helado", "2 vasitos", "Hasta 3 gustos en total"],
    price: PRICES.promoCompartir,
    maxFlavors: 3,
    image: "1624353365286-3f8d62daad51",
  },
];

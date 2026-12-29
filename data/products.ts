import { FLAVOR_LIMITS, PRICES } from "@/data/config";
import type { Presentation } from "@/lib/types";

/** PRESENTACIONES — precios y límites de gustos se editan en data/config.ts */
export const presentations: Presentation[] = [
  {
    id: "cuarto",
    name: "1/4 kg",
    description: "Para darte un gusto o compartir de a dos.",
    price: PRICES.cuarto,
    maxFlavors: FLAVOR_LIMITS.cuarto,
    image: "1649348361043-0b6ed964508c",
  },
  {
    id: "medio",
    name: "1/2 kg",
    description: "Para una sobremesa con amigos.",
    price: PRICES.medio,
    maxFlavors: FLAVOR_LIMITS.medio,
    image: "1630859885680-8f780e2e65a9",
  },
  {
    id: "kilo",
    name: "1 kg",
    description: "Para toda la familia, con más gustos.",
    price: PRICES.kilo,
    maxFlavors: FLAVOR_LIMITS.kilo,
    image: "1648971413826-8377e3c65039",
  },
  {
    id: "cucurucho",
    name: "Cucurucho",
    description: "Crocante y armado con tus gustos.",
    price: PRICES.cucurucho,
    maxFlavors: FLAVOR_LIMITS.cucurucho,
    image: "1555992643-0c053cbd87e1",
  },
  {
    id: "vasito",
    name: "Vasito",
    description: "Práctico, para llevar y disfrutar.",
    price: PRICES.vasito,
    maxFlavors: FLAVOR_LIMITS.vasito,
    image: "1534706936160-d5ee67737249",
  },
];

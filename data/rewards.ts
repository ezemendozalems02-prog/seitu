/** Recompensas iniciales de DEMOSTRACIÓN. Se editan desde el panel del club. */
import type { Reward } from "@/types/loyalty";

const DISCOUNT_IMG = "1551024506-0bccd828d307";

const discount = (value: number, label: string): Reward => ({
  id: `desc-${value}`,
  name: `${label} de descuento`,
  description: "Se descuenta del total de tu próxima compra en el local.",
  cost: value,
  kind: "descuento",
  image: DISCOUNT_IMG,
  active: true,
});

const product = (id: string, name: string, description: string, cost: number, image: string): Reward => ({
  id,
  name,
  description,
  cost,
  kind: "producto",
  image,
  active: true,
});

export const rewards: Reward[] = [
  discount(250, "$250"),
  discount(500, "$500"),
  discount(1000, "$1.000"),
  discount(2000, "$2.000"),
  discount(5000, "$5.000"),
  product("vasito", "Vasito gratis", "Un vasito con los gustos que elijas.", 2500, "1534706936160-d5ee67737249"),
  product("cucurucho", "Cucurucho gratis", "Un cucurucho con los gustos que elijas.", 3000, "1555992643-0c053cbd87e1"),
  product("off-cuarto", "20% en 1/4 kg", "Descuento en un pote de 1/4 kg.", 1200, "1649348361043-0b6ed964508c"),
  product("off-medio", "20% en 1/2 kg", "Descuento en un pote de 1/2 kg.", 2200, "1630859885680-8f780e2e65a9"),
  product("off-kilo", "20% en 1 kg", "Descuento en un pote de 1 kg.", 3800, "1648971413826-8377e3c65039"),
];

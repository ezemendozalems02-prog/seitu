/** Reglas iniciales de SEI TU CLUB (demo). Se pueden cambiar desde el panel del club. */
import { rewards } from "@/data/rewards";
import type { LoyaltyConfig } from "@/types/loyalty";

export const loyaltyConfig: LoyaltyConfig = {
  pesos: 100,
  points: 1,
  minPurchase: 0,
  rewardValidityDays: 30,
  earnTerms: "Los puntos se calculan sobre lo pagado por los productos, sin el delivery, y se acreditan cuando el local confirma el pago.",
  redeemTerms: "Cada código se usa una sola vez en el local y vence según la vigencia indicada. No se cambia por dinero.",
  levelsEnabled: true,
  levelBasis: "puntos",
  levels: [
    { id: "bronce", name: "Bronce", min: 0, benefit: "Bienvenida al club." },
    { id: "plata", name: "Plata", min: 1000, benefit: "Novedades antes que nadie." },
    { id: "oro", name: "Oro", min: 3000, benefit: "Promos exclusivas para socios Oro." },
    { id: "diamante", name: "Diamante", min: 6000, benefit: "Beneficios VIP y sorpresas en tu cumpleaños." },
  ],
  rewards,
};

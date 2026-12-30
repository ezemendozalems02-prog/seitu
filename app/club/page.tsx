import type { Metadata } from "next";
import { LoyaltyLanding } from "@/components/loyalty/LoyaltyLanding";

export const metadata: Metadata = {
  title: "Sei Tu Club · El club de los que siempre vuelven",
  description: "Cada compra tiene su recompensa. Sumá puntos y disfrutá beneficios exclusivos.",
};

export default function ClubPage() {
  return <LoyaltyLanding />;
}

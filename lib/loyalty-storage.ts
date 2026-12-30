/**
 * Persistencia de la demo en localStorage. NO es segura: cualquiera puede leer o
 * modificar estos datos. En producción se reemplaza este archivo por un backend.
 */
import { demoMembers } from "@/data/demo-members";
import { loyaltyConfig } from "@/data/loyalty-config";
import { redeemReward, registerMember, registerPurchase, adjustPoints } from "@/lib/loyalty-engine";
import type { LoyaltyState } from "@/types/loyalty";

const KEY = "sei-tu-virreyes:club:v1";

export function seedState(): LoyaltyState {
  let s: LoyaltyState = {
    version: 1,
    members: [],
    purchases: [],
    movements: [],
    redemptions: [],
    config: JSON.parse(JSON.stringify(loyaltyConfig)) as LoyaltyState["config"],
    nextNumber: 121,
    nextCode: 121,
  };
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
  let receipt = 100;
  for (const d of demoMembers) {
    const joined = ago(d.daysAgo);
    const r = registerMember(s, { ...d, birthDate: "" }, joined);
    s = r.state;
    d.purchases.forEach((products, i) => {
      const date = ago(Math.round(d.daysAgo - ((i + 1) * d.daysAgo) / (d.purchases.length + 0.2)));
      s = registerPurchase(
        s,
        { memberId: r.value.id, receipt: `#${String(++receipt).padStart(5, "0")}`, products, discount: 0, delivery: 0, date: date.slice(0, 10), notes: "Compra de prueba", paid: true },
        date,
      ).state;
    });
    if (d.redeemed) {
      const rewardId = `desc-${d.redeemed}`;
      s = s.config.rewards.some((x) => x.id === rewardId)
        ? redeemReward(s, r.value.id, rewardId, ago(2)).state
        : adjustPoints(s, r.value.id, -d.redeemed, "Ajuste de prueba", ago(2)).state;
    }
  }
  return s;
}

export function loadState(): LoyaltyState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LoyaltyState;
      if (parsed.version === 1 && Array.isArray(parsed.movements)) return parsed;
    }
  } catch {
    /* datos dañados o sin almacenamiento: se vuelve a la demo */
  }
  const s = seedState();
  saveState(s);
  return s;
}

export function saveState(s: LoyaltyState): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export const isLoyaltyKey = (key: string | null) => key === KEY;

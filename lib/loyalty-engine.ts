/**
 * MOTOR DE PUNTOS. Funciones puras: reciben el estado y devuelven uno nuevo.
 * No dependen de React ni del almacenamiento, para poder pasarlas a un backend.
 */
import type { LoyaltyConfig, LoyaltyState, Member, Movement, NewMember, NewPurchase, Purchase, Redemption } from "@/types/loyalty";

export class LoyaltyError extends Error {}

const fail = (message: string): never => {
  throw new LoyaltyError(message);
};

export function randomId(): string {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const cleanDigits = (v: string) => v.replace(/[.\s-]/g, "");
export const maskDni = (dni: string) => `${"•".repeat(Math.max(0, dni.length - 3))}${dni.slice(-3)}`;
export const memberCode = (n: number) => `#${String(n).padStart(6, "0")}`;
export const fullName = (m: Member) => `${m.firstName} ${m.lastName}`;

/* ---------- Consultas ---------- */

export const history = (s: LoyaltyState, memberId: string): Movement[] =>
  s.movements.filter((m) => m.memberId === memberId).sort((a, b) => a.date.localeCompare(b.date));

export const balance = (s: LoyaltyState, memberId: string): number =>
  s.movements.reduce((sum, m) => (m.memberId === memberId ? sum + m.points : sum), 0);

export function memberStats(s: LoyaltyState, memberId: string) {
  const paid = s.purchases.filter((p) => p.memberId === memberId && !p.cancelled);
  const month = new Date().toISOString().slice(0, 7);
  const used = s.redemptions.filter((r) => r.memberId === memberId && r.status !== "anulado").reduce((a, r) => a + r.cost, 0);
  return {
    purchases: paid.length,
    spent: paid.reduce((a, p) => a + Math.max(0, p.products - p.discount), 0),
    earned: paid.reduce((a, p) => a + p.points, 0),
    earnedThisMonth: paid.filter((p) => p.date.startsWith(month)).reduce((a, p) => a + p.points, 0),
    used,
  };
}

export function memberLevel(s: LoyaltyState, memberId: string) {
  const stats = memberStats(s, memberId);
  const value = s.config.levelBasis === "gasto" ? stats.spent : stats.earned;
  const levels = [...s.config.levels].sort((a, b) => a.min - b.min);
  const current = [...levels].reverse().find((l) => value >= l.min) ?? levels[0];
  return { current, next: levels.find((l) => l.min > value), value };
}

export function findByDni(s: LoyaltyState, dni: string): Member | undefined {
  const d = cleanDigits(dni);
  return s.members.find((m) => m.dni === d);
}

/** Busca por el contenido del QR, el identificador, el número de socio, DNI o nombre. */
export function searchMembers(s: LoyaltyState, query: string): Member[] {
  const q = query.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (!q) return s.members;
  const token = q.includes("socio=") ? q.split("socio=")[1] : q;
  const num = q.replace("#", "");
  return s.members.filter((m) => {
    const name = `${m.firstName} ${m.lastName}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return (
      m.id === token ||
      name.includes(q) ||
      m.dni === cleanDigits(q) ||
      (/^\d{1,6}$/.test(num) && m.number === Number(num))
    );
  });
}

export function calculatePoints(config: LoyaltyConfig, products: number, discount: number): number {
  const paid = Math.max(0, products - discount);
  if (config.pesos <= 0 || paid < config.minPurchase) return 0;
  return Math.floor((paid * config.points) / config.pesos);
}

/* ---------- Operaciones ---------- */

export function validateMember(s: LoyaltyState, input: NewMember): Partial<Record<keyof NewMember, string>> {
  const errors: Partial<Record<keyof NewMember, string>> = {};
  if (input.firstName.trim().length < 2) errors.firstName = "Ingresá el nombre.";
  if (input.lastName.trim().length < 2) errors.lastName = "Ingresá el apellido.";
  const dni = cleanDigits(input.dni);
  if (!/^\d{7,8}$/.test(dni)) errors.dni = "El DNI tiene 7 u 8 números.";
  else if (findByDni(s, dni)) errors.dni = "Ya hay un socio con ese DNI.";
  const phone = input.whatsapp.replace(/[\s()+-]/g, "");
  if (!/^\d{8,15}$/.test(phone)) errors.whatsapp = "Ingresá un WhatsApp válido.";
  if (input.birthDate && input.birthDate > new Date().toISOString().slice(0, 10)) errors.birthDate = "La fecha no puede ser futura.";
  return errors;
}

export function registerMember(s: LoyaltyState, input: NewMember, now = new Date().toISOString()) {
  const errors = Object.values(validateMember(s, input));
  if (errors.length) fail(errors[0] as string);
  const member: Member = {
    id: randomId(),
    number: s.nextNumber,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    dni: cleanDigits(input.dni),
    whatsapp: input.whatsapp.trim(),
    birthDate: input.birthDate,
    createdAt: now,
  };
  return { state: { ...s, members: [...s.members, member], nextNumber: s.nextNumber + 1 }, value: member };
}

const movement = (memberId: string, type: Movement["type"], description: string, points: number, date: string): Movement => ({
  id: randomId(),
  memberId,
  type,
  description,
  points,
  date,
});

export function checkPurchase(s: LoyaltyState, input: NewPurchase): number {
  if (!s.members.some((m) => m.id === input.memberId)) fail("No se encontró el socio.");
  const receipt = input.receipt.trim().toLowerCase();
  if (!receipt) fail("Ingresá el número de comprobante.");
  if (s.purchases.some((p) => p.receipt.toLowerCase() === receipt)) fail("Ese comprobante ya fue registrado.");
  if (!(input.products > 0)) fail("Ingresá el importe de los productos.");
  if (input.discount < 0 || input.delivery < 0) fail("Los importes no pueden ser negativos.");
  if (input.discount > input.products) fail("El descuento no puede superar el importe.");
  if (!input.date || input.date > new Date().toLocaleDateString("sv-SE")) fail("Revisá la fecha de la compra.");
  return calculatePoints(s.config, input.products, input.discount);
}

export function registerPurchase(s: LoyaltyState, input: NewPurchase, now = new Date().toISOString()) {
  const points = checkPurchase(s, input);
  if (!input.paid) fail("Confirmá que la compra fue pagada.");
  const { paid: _paid, ...data } = input;
  void _paid;
  const purchase: Purchase = { ...data, id: randomId(), receipt: input.receipt.trim(), points, cancelled: false };
  return {
    state: {
      ...s,
      purchases: [...s.purchases, purchase],
      movements: [...s.movements, movement(input.memberId, "compra", `Compra ${purchase.receipt}`, points, now)],
    },
    value: purchase,
  };
}

/** Cancela una compra y revierte sus puntos, sin borrar el movimiento original. */
export function reversePurchase(s: LoyaltyState, purchaseId: string, now = new Date().toISOString()) {
  const p = s.purchases.find((x) => x.id === purchaseId) ?? fail("No se encontró la compra.");
  if (p.cancelled) fail("Esa compra ya estaba cancelada.");
  if (balance(s, p.memberId) < p.points) fail("No alcanza el saldo: esos puntos ya se usaron. Anulá primero un canje pendiente.");
  return {
    state: {
      ...s,
      purchases: s.purchases.map((x) => (x.id === p.id ? { ...x, cancelled: true } : x)),
      movements: [...s.movements, movement(p.memberId, "reversion", `Reversión de la compra ${p.receipt}`, -p.points, now)],
    },
    value: p,
  };
}

export function adjustPoints(s: LoyaltyState, memberId: string, points: number, reason: string, now = new Date().toISOString()) {
  if (!Number.isInteger(points) || points === 0) fail("Ingresá una cantidad de puntos distinta de cero.");
  if (!reason.trim()) fail("Ingresá el motivo del ajuste.");
  if (balance(s, memberId) + points < 0) fail("El saldo no puede quedar negativo.");
  return { state: { ...s, movements: [...s.movements, movement(memberId, "ajuste", reason.trim(), points, now)] }, value: points };
}

export function redeemReward(s: LoyaltyState, memberId: string, rewardId: string, now = new Date().toISOString()) {
  const reward = s.config.rewards.find((r) => r.id === rewardId && r.active) ?? fail("La recompensa ya no está disponible.");
  if (balance(s, memberId) < reward.cost) fail("No tenés puntos suficientes.");
  const expires = new Date(now);
  expires.setDate(expires.getDate() + s.config.rewardValidityDays);
  const redemption: Redemption = {
    code: `STC-${String(s.nextCode).padStart(6, "0")}`,
    memberId,
    rewardName: reward.name,
    cost: reward.cost,
    createdAt: now,
    expiresAt: expires.toISOString(),
    status: "pendiente",
  };
  return {
    state: {
      ...s,
      nextCode: s.nextCode + 1,
      redemptions: [...s.redemptions, redemption],
      movements: [...s.movements, movement(memberId, "canje", `Canje: ${reward.name} (${redemption.code})`, -reward.cost, now)],
    },
    value: redemption,
  };
}

export function validateRedemption(s: LoyaltyState, code: string, now = new Date().toISOString()): Redemption {
  const r = s.redemptions.find((x) => x.code === code.trim().toUpperCase()) ?? fail("No existe ese código.");
  if (r.status === "usado") fail("Ese código ya fue utilizado.");
  if (r.status === "anulado") fail("Ese código fue anulado.");
  if (r.expiresAt < now) fail("Ese código está vencido.");
  return r;
}

export function useRedemption(s: LoyaltyState, code: string, now = new Date().toISOString()) {
  const r = validateRedemption(s, code, now);
  return {
    state: { ...s, redemptions: s.redemptions.map((x) => (x.code === r.code ? { ...x, status: "usado" as const, usedAt: now } : x)) },
    value: r,
  };
}

/** Anula un canje sin usar y devuelve los puntos. */
export function cancelRedemption(s: LoyaltyState, code: string, now = new Date().toISOString()) {
  const r = s.redemptions.find((x) => x.code === code) ?? fail("No existe ese código.");
  if (r.status !== "pendiente") fail("Solo se puede anular un canje pendiente.");
  return {
    state: {
      ...s,
      redemptions: s.redemptions.map((x) => (x.code === code ? { ...x, status: "anulado" as const } : x)),
      movements: [...s.movements, movement(r.memberId, "reversion", `Canje anulado (${code})`, r.cost, now)],
    },
    value: r,
  };
}

export function updateConfig(s: LoyaltyState, config: LoyaltyConfig) {
  if (!(config.pesos > 0) || !(config.points > 0)) fail("La regla de puntos necesita valores mayores a cero.");
  if (!(config.rewardValidityDays > 0)) fail("La vigencia debe ser de al menos un día.");
  if (config.rewards.some((r) => !r.name.trim() || !(r.cost > 0))) fail("Cada recompensa necesita nombre y puntos.");
  return { state: { ...s, config }, value: config };
}

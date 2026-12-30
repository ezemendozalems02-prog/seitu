export interface Member {
  /** Identificador aleatorio: es lo que viaja en el QR (nunca el DNI). */
  id: string;
  number: number;
  firstName: string;
  lastName: string;
  /** Dato privado: mostrar siempre enmascarado. */
  dni: string;
  whatsapp: string;
  birthDate: string;
  createdAt: string;
}

export interface Purchase {
  id: string;
  memberId: string;
  receipt: string;
  products: number;
  discount: number;
  delivery: number;
  date: string;
  notes: string;
  points: number;
  cancelled: boolean;
}

export type MovementType = "compra" | "canje" | "reversion" | "ajuste";

/** Libro de movimientos: nunca se borra. El saldo es la suma de `points`. */
export interface Movement {
  id: string;
  memberId: string;
  type: MovementType;
  description: string;
  points: number;
  date: string;
}

export type RewardKind = "descuento" | "producto";

export interface Reward {
  id: string;
  name: string;
  description: string;
  cost: number;
  kind: RewardKind;
  image: string;
  active: boolean;
}

export interface Redemption {
  code: string;
  memberId: string;
  rewardName: string;
  cost: number;
  createdAt: string;
  expiresAt: string;
  status: "pendiente" | "usado" | "anulado";
  usedAt?: string;
}

export interface Level {
  id: "bronce" | "plata" | "oro" | "diamante";
  name: string;
  min: number;
  benefit: string;
}

export interface LoyaltyConfig {
  /** Se otorgan `points` por cada `pesos` gastados. */
  pesos: number;
  points: number;
  minPurchase: number;
  rewardValidityDays: number;
  earnTerms: string;
  redeemTerms: string;
  levelsEnabled: boolean;
  levelBasis: "puntos" | "gasto";
  levels: Level[];
  rewards: Reward[];
}

export interface LoyaltyState {
  version: 1;
  members: Member[];
  purchases: Purchase[];
  movements: Movement[];
  redemptions: Redemption[];
  config: LoyaltyConfig;
  nextNumber: number;
  nextCode: number;
}

export interface NewMember {
  firstName: string;
  lastName: string;
  dni: string;
  whatsapp: string;
  birthDate: string;
}

export interface NewPurchase {
  memberId: string;
  receipt: string;
  products: number;
  discount: number;
  delivery: number;
  date: string;
  notes: string;
  /** El empleado confirma que el pago está hecho. */
  paid: boolean;
}

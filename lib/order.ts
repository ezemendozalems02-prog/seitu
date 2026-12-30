import { brand } from "@/data/brand";
import { DEMO_PRICES, delivery } from "@/data/config";
import { categories, flavors } from "@/data/flavors";
import { presentations } from "@/data/products";
import { promotions } from "@/data/promotions";
import type { CartItem, CustomerData, DeliveryMode, ItemKind } from "@/lib/types";
import { formatPrice } from "@/lib/format";

/* ------------------------------ Carrito ------------------------------ */

export function itemKey(kind: ItemKind, refId: string, flavorIds: string[]): string {
  return `${kind}:${refId}:${[...flavorIds].sort().join(",")}`;
}

export function lineTotal(item: CartItem): number {
  return item.unitPrice * item.qty;
}

export function itemCount(items: CartItem[]): number {
  return items.reduce((acc, item) => acc + item.qty, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((acc, item) => acc + lineTotal(item), 0);
}

/** true si el costo de envío no está configurado y lo confirma el local. */
export function shippingPending(mode: DeliveryMode): boolean {
  return mode === "delivery" && delivery.fee === null;
}

export function shippingCost(mode: DeliveryMode, subtotal: number): number {
  if (mode !== "delivery" || subtotal <= 0 || delivery.fee === null) return 0;
  if (delivery.freeFrom > 0 && subtotal >= delivery.freeFrom) return 0;
  return delivery.fee;
}

export function cartTotal(items: CartItem[], mode: DeliveryMode): number {
  const subtotal = cartSubtotal(items);
  return subtotal + shippingCost(mode, subtotal);
}

/** Agrega un ítem; si ya existe la misma combinación (formato + gustos), suma cantidad. */
export function addToCart(
  items: CartItem[],
  input: Omit<CartItem, "key">,
): CartItem[] {
  const key = itemKey(input.kind, input.refId, input.flavors);
  const existing = items.find((i) => i.key === key);
  if (existing) {
    return items.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + input.qty, 99) } : i));
  }
  return [...items, { ...input, key }];
}

/** Reemplaza un ítem conservando su lugar; si queda igual a otro, los une. */
export function replaceItem(items: CartItem[], key: string, input: Omit<CartItem, "key">): CartItem[] {
  const newKey = itemKey(input.kind, input.refId, input.flavors);
  const twin = newKey !== key ? items.find((i) => i.key === newKey) : undefined;
  const qty = Math.min(input.qty + (twin?.qty ?? 0), 99);
  return items
    .filter((i) => i !== twin)
    .map((i) => (i.key === key ? { ...input, qty, key: newKey } : i));
}

export function setItemQty(items: CartItem[], key: string, qty: number): CartItem[] {
  if (qty <= 0) return items.filter((i) => i.key !== key);
  return items.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 99) } : i));
}

/** Descarta ítems guardados que ya no existen en el catálogo y actualiza precios. */
export function sanitizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const result: CartItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const i = entry as Partial<CartItem>;
    if (typeof i.refId !== "string" || typeof i.qty !== "number" || i.qty < 1) continue;
    const ref =
      i.kind === "promo"
        ? promotions.find((p) => p.id === i.refId)
        : presentations.find((p) => p.id === i.refId);
    if (!ref) continue;
    const flavorIds = Array.isArray(i.flavors)
      ? i.flavors.filter((f): f is string => typeof f === "string" && flavors.some((x) => x.id === f))
      : [];
    const kind: ItemKind = i.kind === "promo" ? "promo" : "presentation";
    result.push({
      key: itemKey(kind, ref.id, flavorIds),
      kind,
      refId: ref.id,
      name: "title" in ref ? ref.title : ref.name,
      unitPrice: ref.price,
      qty: Math.min(Math.floor(i.qty), 99),
      flavors: flavorIds,
    });
  }
  return result;
}

/* ------------------------------ Gustos ------------------------------ */

export function flavorName(id: string): string {
  const flavor = flavors.find((f) => f.id === id);
  if (!flavor) return id;
  // Chocolate, Dulce de leche y Frutilla están en dos categorías: se aclara cuál es.
  const repeated = flavors.some((f) => f.id !== id && f.name === flavor.name);
  if (!repeated) return flavor.name;
  return `${flavor.name} (${categories.find((c) => c.id === flavor.category)?.short})`;
}

export function flavorNames(ids: string[]): string[] {
  return ids.map(flavorName);
}

/* ------------------------------ Checkout ------------------------------ */

export const emptyCustomer: CustomerData = {
  name: "",
  whatsapp: "",
  address: "",
  number: "",
  apartment: "",
  betweenStreets: "",
  reference: "",
  notes: "",
};

export type CustomerErrors = Partial<Record<keyof CustomerData, string>>;

export function validateCustomer(c: CustomerData, mode: DeliveryMode): CustomerErrors {
  const errors: CustomerErrors = {};
  if (c.name.trim().length < 3) errors.name = "Ingresá tu nombre y apellido.";
  const digits = c.whatsapp.replace(/\D/g, "");
  if (digits.length < 8) errors.whatsapp = "Ingresá un número de WhatsApp válido.";
  if (mode === "delivery" && c.address.trim().length < 3) {
    errors.address = "Ingresá la calle.";
  }
  if (mode === "delivery" && !c.number.trim()) errors.number = "Ingresá la altura.";
  return errors;
}

export function buildWhatsAppMessage(
  items: CartItem[],
  customer: CustomerData,
  mode: DeliveryMode,
  clubMember = "",
): string {
  const subtotal = cartSubtotal(items);
  const shipping = shippingCost(mode, subtotal);
  const total = subtotal + shipping;
  const lines: string[] = [];

  lines.push(`*NUEVO PEDIDO — ${brand.name.toUpperCase()}*`);
  lines.push("");
  lines.push(`*Cliente:* ${customer.name.trim()}`);
  lines.push(`*WhatsApp:* ${customer.whatsapp.trim()}`);
  lines.push(`*Modalidad:* ${mode === "delivery" ? "Delivery" : "Retiro por el local"}`);

  if (mode === "delivery") {
    const apt = customer.apartment.trim();
    lines.push(`*Dirección:* ${customer.address.trim()} ${customer.number.trim()}${apt ? `, ${apt}` : ""}`);
    if (customer.betweenStreets.trim()) lines.push(`*Entre calles:* ${customer.betweenStreets.trim()}`);
    if (customer.reference.trim()) lines.push(`*Referencias:* ${customer.reference.trim()}`);
  } else {
    lines.push(`*Retira en:* ${brand.address}`);
  }

  if (clubMember) lines.push(`*Socio Sei Tu Club:* ${clubMember}`);
  lines.push("");
  lines.push("*PEDIDO*");
  items.forEach((item) => {
    lines.push(`• ${item.qty} x ${item.name} — ${formatPrice(lineTotal(item))}`);
    if (item.qty > 1) lines.push(`   (${formatPrice(item.unitPrice)} c/u)`);
    if (item.flavors.length) lines.push(`   Gustos: ${flavorNames(item.flavors).join(", ")}`);
  });

  lines.push("");
  lines.push(`Subtotal: ${formatPrice(subtotal)}`);
  if (mode === "delivery") {
    const label = shippingPending(mode) ? "A confirmar" : shipping === 0 ? "Sin cargo" : formatPrice(shipping);
    lines.push(`Envío: ${label}`);
  }
  lines.push(`*TOTAL${shippingPending(mode) ? " (sin envío)" : ""}: ${formatPrice(total)}*`);
  if (DEMO_PRICES) lines.push("_Precios de referencia, a confirmar por el local._");

  if (customer.notes.trim()) {
    lines.push("");
    lines.push(`*Observaciones:* ${customer.notes.trim()}`);
  }

  return lines.join("\n");
}

/** Enlace para consultas generales (no pedidos). */
export function inquiryUrl(message = `¡Hola ${brand.name}! Quería hacer una consulta.`): string {
  return whatsappUrl(brand.whatsapp, message);
}

export function whatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

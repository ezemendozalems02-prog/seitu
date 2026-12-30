/**
 * Carta editable desde el panel de ejemplo. Los cambios se guardan en este navegador
 * y se aplican sobre los datos de /data: el resto de los visitantes no los ve.
 */
import { brand } from "@/data/brand";
import { delivery } from "@/data/config";
import { flavors } from "@/data/flavors";
import { presentations } from "@/data/products";
import { promotions } from "@/data/promotions";
import type { Flavor, Presentation, Promotion } from "@/lib/types";

export const CATALOG_KEY = "sei-tu-virreyes:catalog:v1";

export interface Catalog {
  flavors: (Flavor & { soldOut?: boolean })[];
  presentations: (Presentation & { hidden?: boolean })[];
  promotions: (Promotion & { hidden?: boolean })[];
  hours: string;
  fee: string;
}

const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

// Copias de fábrica, tomadas antes de aplicar cualquier cambio.
const base = copy({ flavors, presentations, promotions });
const baseFee = delivery.fee;

export const defaultCatalog = (): Catalog => ({
  ...copy(base),
  hours: "",
  fee: baseFee === null ? "" : String(baseFee),
});

export function loadCatalog(): Catalog | null {
  try {
    const raw = window.localStorage.getItem(CATALOG_KEY);
    return raw ? { ...defaultCatalog(), ...(JSON.parse(raw) as Partial<Catalog>) } : null;
  } catch {
    return null;
  }
}

export function saveCatalog(c: Catalog | null): void {
  try {
    if (c) window.localStorage.setItem(CATALOG_KEY, JSON.stringify(c));
    else window.localStorage.removeItem(CATALOG_KEY);
  } catch {
    /* ignorar */
  }
}

function replace<T>(target: T[], next: T[]) {
  target.splice(0, target.length, ...next);
}

/** Aplica los cambios guardados. Devuelve true si había alguno. */
export function applyCatalog(): boolean {
  const c = loadCatalog();
  if (!c) return false;
  replace(flavors, c.flavors.filter((f) => !f.soldOut && f.name.trim()));
  const atLeastOne = <T extends { maxFlavors: number }>(p: T) => ({ ...p, maxFlavors: Math.max(1, p.maxFlavors) });
  replace(presentations, c.presentations.filter((p) => !p.hidden && p.price > 0 && p.name.trim()).map(atLeastOne));
  replace(promotions, c.promotions.filter((p) => !p.hidden && p.price > 0 && p.title.trim()).map(atLeastOne));
  delivery.fee = c.fee === "" ? null : Number(c.fee);
  brand.hours = c.hours
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.indexOf(":");
      return i > 0 ? { days: line.slice(0, i), time: line.slice(i + 1).trim() } : { days: "Horario", time: line };
    });
  return true;
}

export type FlavorCategory = "especiales" | "cremas" | "chocolates" | "frutales";

export interface Flavor {
  id: string;
  name: string;
  description: string;
  category: FlavorCategory;
  /** ID de foto de Unsplash (o ruta local que empiece con "/") */
  image: string;
}

export interface Presentation {
  id: string;
  name: string;
  description: string;
  price: number;
  /** Cantidad máxima de gustos que se pueden elegir */
  maxFlavors: number;
  image: string;
  badge?: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  includes: string[];
  price: number;
  regularPrice?: number;
  maxFlavors: number;
  /** Si se define, solo se pueden elegir gustos de estas categorías */
  allowedCategories?: FlavorCategory[];
  image: string;
  badge?: string;
}

export type ItemKind = "presentation" | "promo";

export interface CartItem {
  key: string;
  kind: ItemKind;
  refId: string;
  name: string;
  unitPrice: number;
  qty: number;
  /** IDs de los gustos elegidos */
  flavors: string[];
}

export type DeliveryMode = "delivery" | "pickup";

export interface CustomerData {
  name: string;
  whatsapp: string;
  address: string;
  number: string;
  apartment: string;
  betweenStreets: string;
  reference: string;
  notes: string;
}

export type OrderRequest =
  | { kind: "presentation"; id: string; preset?: string[] }
  | { kind: "promo"; id: string; preset?: string[] }
  | { kind: "choose"; preset?: string[] }
  /** Modificar los gustos de un producto que ya está en el carrito */
  | { kind: "edit"; key: string };

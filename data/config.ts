/**
 * CONFIGURACIÓN COMERCIAL — precios, envío y límites de gustos.
 *
 * Otros archivos editables:
 *   data/brand.ts       nombre, logo, contacto, dirección, redes
 *   data/flavors.ts     carta de sabores
 *   data/products.ts    presentaciones (1/4, 1/2, 1 kg, cucurucho, vasito)
 *   data/promotions.ts  promociones y combos
 */

/**
 * true  = la web y el mensaje de WhatsApp aclaran que los precios son de demostración.
 * Pasar a false recién cuando los PRICES de abajo sean los oficiales.
 */
export const DEMO_PRICES = true;

/** PRECIOS DE DEMOSTRACIÓN (en pesos). No son precios oficiales del negocio. */
export const PRICES = {
  cuarto: 6500,
  medio: 11500,
  kilo: 20000,
  cucurucho: 3000,
  vasito: 2500,

  // Promos: por ahora valen lo mismo que la suma de sus productos (no se inventan descuentos).
  promoFamiliar: 31500,
  promoFinde: 26000,
  promoDosMedios: 23000,
  promoCompartir: 16500,
};

/** Cantidad máxima de gustos por presentación. */
export const FLAVOR_LIMITS = {
  cuarto: 2,
  medio: 3,
  kilo: 4,
  cucurucho: 2,
  vasito: 2,
};

export const delivery: { fee: number | null; freeFrom: number; eta: string; pickupEta: string } = {
  /** Costo de envío en pesos. null = "a confirmar por WhatsApp"; 0 = sin cargo. */
  fee: null,
  /** Envío sin cargo desde este subtotal (0 = no aplica). Solo se usa si `fee` tiene un valor. */
  freeFrom: 0,
  /** Demoras estimadas, ej. "30 a 45 min". Vacío = no se muestra. */
  eta: "",
  pickupEta: "",
};

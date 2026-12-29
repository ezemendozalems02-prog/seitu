/** Formatea un número como precio en pesos argentinos: 11500 -> "$11.500" */
export function formatPrice(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}$${digits}`;
}

/**
 * Arma la URL de una foto. Acepta un ID de Unsplash o una ruta local ("/fotos/x.jpg").
 * `sat` y `sepia` dan a todas las fotos de Unsplash el mismo tono cálido.
 */
export function photoUrl(image: string, width = 800, height?: number): string {
  if (image.startsWith("/") || image.startsWith("http")) return image;
  const h = height ? `&h=${height}` : "";
  return `https://images.unsplash.com/photo-${image}?auto=format&fit=crop&w=${width}${h}&q=70&sat=-8&sepia=12`;
}

export function photoSrcSet(image: string, widths: number[], ratio?: number): string | undefined {
  if (image.startsWith("/") || image.startsWith("http")) return undefined;
  return widths
    .map((w) => `${photoUrl(image, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`)
    .join(", ");
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}

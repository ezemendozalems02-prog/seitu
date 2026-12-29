/** IDENTIDAD Y CONTACTO — datos reales del negocio. */

const address = "Av. Avellaneda 3397, esquina Las Piedras, Virreyes, Buenos Aires";

export const brand = {
  name: "Sei Tu Virreyes",
  fullName: "Heladería Sei Tu Virreyes",
  tagline: "Heladería y cafetería",
  area: "Virreyes, Buenos Aires",
  headline: "El sabor de disfrutar cada momento.",
  subheadline: "Descubrí todos nuestros sabores y encontrá tu próximo favorito.",
  closing: "Un sabor para cada momento.",

  /**
   * LOGO ORIGINAL: guardá el archivo en /public (ej. public/logo.png) y poné acá "/logo.png".
   * Se usa en encabezado, portada, footer y pantalla de carga.
   * Vacío = se muestra el nombre escrito, como espacio provisorio.
   */
  logo: "",
  /** Versión del logo para fondos oscuros (opcional). Vacío = usa `logo`. */
  logoOnDark: "",
  /** Imagen de la vista previa al compartir el enlace (1200 x 630). */
  shareImage: "/compartir.jpg",

  /** Solo números, con código de país. */
  whatsapp: "5491160333137",
  whatsappDisplay: "11 6033-3137",

  instagram: {
    handle: "@heladeriaseituvirreyes",
    url: "https://www.instagram.com/heladeriaseituvirreyes/",
  },

  address,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Av. Avellaneda 3397, Virreyes, Buenos Aires",
  )}`,

  /** Tiendas en apps. Pegá la URL y el nombre pasa a ser un enlace. */
  apps: [
    { name: "Rappi", url: "" },
    { name: "PedidosYa", url: "" },
  ],

  /** Abre "Escribir una reseña" en la ficha de Google del local. Vacío = no se muestra. */
  googleReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJG6zlKl-lvJURW-7U8I3KxdY",

  /** Ej: [{ days: "Lunes a jueves", time: "12 a 00 hs" }]. Vacío = no se muestra. */
  hours: [] as { days: string; time: string }[],
};

/** Fotos de portada y de "Sobre nosotros": ID de Unsplash o ruta local ("/fotos/x.jpg"). */
export const PHOTOS = {
  hero: "1549395156-e0c1fe6fc7a5",
  aboutMain: "1576506295286-5cda18df43e7",
  aboutTub: "1628815870980-f416105d89b3",
  aboutPots: "1630859885680-8f780e2e65a9",
};

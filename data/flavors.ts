import type { Flavor, FlavorCategory } from "@/lib/types";

/**
 * CARTA DE SABORES
 * `image` acepta un ID de Unsplash o una ruta local ("/fotos/pistacho.jpg" dentro de /public).
 * Las fotos actuales son ilustrativas: conviene reemplazarlas por fotos propias.
 */

export const categories: { id: FlavorCategory; label: string; short: string }[] = [
  { id: "especiales", label: "Especiales", short: "Especiales" },
  { id: "cremas", label: "Cremas", short: "Cremas" },
  { id: "chocolates", label: "Chocolates y sabores especiales", short: "Chocolates" },
  { id: "frutales", label: "Frutales", short: "Frutales" },
];

const f = (
  category: FlavorCategory,
  id: string,
  name: string,
  description: string,
  image: string,
): Flavor => ({ id, name, description, category, image });

export const flavors: Flavor[] = [
  // Especiales
  f("especiales", "esp-pistacho", "Pistacho", "Cremoso, tostado y con carácter propio.", "1603736029103-dafad0eb0906"),
  f("especiales", "esp-chocolate", "Chocolate", "Intenso, suave y bien chocolatoso.", "1580915411954-282cb1b0d780"),
  f("especiales", "esp-dulce-de-leche", "Dulce de leche", "El gusto que nunca falta en la mesa.", "1549395156-e0c1fe6fc7a5"),
  f("especiales", "esp-chocolate-mousse", "Chocolate mousse", "Aireado y sedoso, para comer despacio.", "1561845730-208ad5910553"),
  f("especiales", "esp-frutilla", "Frutilla", "Fresca, dulce y bien rosada.", "1633933358116-a27b902fad35"),

  // Cremas
  f("cremas", "chocolate", "Chocolate", "El clásico que siempre va.", "1562790879-dfde82829db0"),
  f("cremas", "dulce-de-leche", "Dulce de leche", "Suave, dulce y bien argentino.", "1576506295286-5cda18df43e7"),
  f("cremas", "frutilla-a-la-crema", "Frutilla a la crema", "Frutilla y crema en su punto justo.", "1532678465554-94846274c297"),
  f("cremas", "vainilla", "Vainilla", "Simple, perfumada y delicada.", "1568903880699-b53f3e0c2b96"),
  f("cremas", "americana", "Americana", "La crema en su versión más pura.", "1628815870980-f416105d89b3"),
  f("cremas", "crema-del-cielo", "Crema del cielo", "El celeste preferido de los más chicos.", "1629385744299-74b9cf013f52"),
  f("cremas", "multisabor", "Multisabor", "Varios sabores en una misma cucharada.", "1560008581-09826d1de69e"),
  f("cremas", "dulce-de-leche-granizado", "Dulce de leche granizado", "Dulce de leche con chocolate crocante.", "1551024506-0bccd828d307"),
  f("cremas", "banana", "Banana", "Dulce, suave y bien frutal.", "1528825871115-3581a5387919"),
  f("cremas", "granizado", "Granizado", "Crema con lluvia de chocolate.", "1477505982272-ead89926a577"),
  f("cremas", "menta-granizada", "Menta granizada", "Fresca, con chocolate crocante.", "1534706936160-d5ee67737249"),
  f("cremas", "banana-split", "Banana split", "El postre clásico hecho helado.", "1514849302-984523450cf4"),
  f("cremas", "mantecol", "Mantecol", "Con todo el sabor del maní.", "1765478006783-2df9698dfef6"),
  f("cremas", "tiramisu", "Tiramisú", "Inspirado en el postre italiano.", "1571877227200-a0d98ea607e9"),
  f("cremas", "frutos-patagonicos", "Frutos patagónicos", "Frutal, intenso y de color profundo.", "1566454419290-57a64afe30ac"),
  f("cremas", "mascarpone-frutos-rojos", "Mascarpone con frutos rojos", "Cremoso, con contraste frutal.", "1567327613485-fbc7bf196198"),

  // Chocolates y sabores especiales
  f("chocolates", "chocolate-blanco", "Chocolate blanco", "Dulce, suave y aterciopelado.", "1707553851664-5985b32734c0"),
  f("chocolates", "chocolate-con-almendras", "Chocolate con almendras", "Chocolate con un toque crocante.", "1690571135405-3606ad29cf05"),
  f("chocolates", "cereza-a-la-crema", "Cereza a la crema", "Crema suave con notas de cereza.", "1582716401301-b2407dc7563d"),
  f("chocolates", "sambayon", "Sambayón", "Un tradicional que no pasa de moda.", "1724805053558-aea1220afbfa"),
  f("chocolates", "dulce-de-leche-con-nuez", "Dulce de leche con nuez", "Dulce de leche y nuez, dupla ganadora.", "1624353365286-3f8d62daad51"),
  f("chocolates", "tramontana", "Tramontana", "Crema, dulce de leche y bocados crocantes.", "1557142046-c704a3adf364"),
  f("chocolates", "dulce-de-leche-sei-tu", "Dulce de leche Sei Tu", "Nuestra versión del favorito de todos.", "1557480091-8b815bba4064"),
  f("chocolates", "crema-oreo", "Crema Oreo", "Crema con galletitas de chocolate.", "1563805042-7684c019e1cb"),
  f("chocolates", "super-choco-sei-tu", "Súper choco Sei Tu", "Para los que nunca tienen suficiente chocolate.", "1511381939415-e44015466834"),
  f("chocolates", "chocolate-marroc", "Chocolate marroc", "Con el sabor del bombón de siempre.", "1599599810769-bcde5a160d32"),
  f("chocolates", "bananita-dolca", "Bananita Dolca", "Banana y chocolate, puro recuerdo.", "1581098721508-b9c242bb2e1b"),

  // Frutales
  f("frutales", "limon", "Limón", "Fresco, ácido y bien helado.", "1751688256197-e27a30081f51"),
  f("frutales", "anana", "Ananá", "Tropical, jugoso y refrescante.", "1550258987-190a2d41a8ba"),
  f("frutales", "frutilla", "Frutilla", "Puro sabor a frutilla.", "1621096229451-38ce90f1035c"),
  f("frutales", "durazno", "Durazno", "Suave, dulce y veraniego.", "1570197788417-0e82375c9371"),
  f("frutales", "limon-a-la-reina", "Limón a la reina", "Una vuelta distinta al limón de siempre.", "1590502593747-42a996133562"),
];

# Sei Tu Virreyes — Heladería y cafetería

Link digital, carta interactiva, promociones y pedidos por WhatsApp. Mobile first.

Demo comercial: sin base de datos, backend ni autenticación. El carrito se guarda en `localStorage` y el pedido
se arma como un mensaje de WhatsApp que envía el propio cliente.

## Qué editar

| Archivo | Contenido |
| --- | --- |
| `data/brand.ts` | Nombre, textos, **logo**, WhatsApp, Instagram, dirección, horarios, enlaces de Rappi y PedidosYa |
| `data/config.ts` | **Precios**, límite de gustos, costo de envío, aviso de precios de demostración |
| `data/flavors.ts` | Sabores y categorías |
| `data/products.ts` | Presentaciones |
| `data/promotions.ts` | Promociones y combos |

## Pendiente antes de publicar

- **Logo:** guardar el original en `public/` y completar `logo` en `data/brand.ts`. Reemplazar también
  `app/icon.svg` (favicon) y `public/compartir.jpg` (vista previa del enlace, 1200 x 630).
- **Precios:** cargar los oficiales en `PRICES` y pasar `DEMO_PRICES` a `false`.
- **Envío:** `delivery.fee` en `null` muestra "A confirmar". Poner el importe para sumarlo al total.
- **Horarios, Rappi y PedidosYa:** no se muestran (o figuran sin enlace) hasta completarlos.
- **Fotos:** son ilustrativas (Unsplash). Cada `image` acepta también una ruta local, ej. `/fotos/pistacho.jpg`.

## Desarrollo

```bash
npm install
npm run dev
```

Next.js (App Router), React, TypeScript, Tailwind CSS v4, Framer Motion y Lucide.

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

- **Logo:** cargado (`public/logo.webp`, `app/icon.png`, `app/apple-icon.png`, `public/compartir.jpg`).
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

## Sei Tu Club y paneles (DEMO)

- `/club`: registro, consulta por DNI, puntos, canjes e historial.
- `/admin/sei-tu-club`: socios, compras, canjes, reglas y QR. `/admin`: variantes, sabores, promos y local.
- Usuario y contraseña de ejemplo en `data/admin.ts`. El acceso es simulado.
- Todo vive en `localStorage`: no es seguro y cada navegador tiene sus propios datos. No usar con clientes ni puntos reales.
- Para producción: reemplazar `lib/loyalty-storage.ts` por un backend (base de datos, autenticación de empleados,
  validación de clientes por WhatsApp o PIN, protección de datos, auditoría e integración con ventas). El motor está en `lib/loyalty-engine.ts`.

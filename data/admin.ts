/**
 * PANEL DE EJEMPLO (/admin). No es seguridad real: estos datos viajan al navegador
 * y cualquiera puede leerlos. No usar una contraseña que se use en otro lado.
 */
export const DEMO_ADMIN = { user: "admin", password: "demo1234" };

/** Pedidos inventados, solo para ver cómo se vería la lista. */
export const SAMPLE_ORDERS = [
  { id: "EJ-001", customer: "Cliente de ejemplo A", mode: "Delivery", detail: "1 kg · Pistacho, Tramontana, Limón", total: 20000 },
  { id: "EJ-002", customer: "Cliente de ejemplo B", mode: "Retiro", detail: "2 x 1/4 kg · Chocolate, Frutilla", total: 13000 },
  { id: "EJ-003", customer: "Cliente de ejemplo C", mode: "Delivery", detail: "1/2 kg · Mantecol, Sambayón", total: 11500 },
];

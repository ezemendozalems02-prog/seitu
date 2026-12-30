"use client";

import { ClubCheckout } from "@/components/loyalty/ClubCheckout";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  ChevronDown,
  IceCreamCone,
  MapPin,
  Minus,
  Pencil,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { Sheet } from "@/components/Sheet";
import { brand } from "@/data/brand";
import { DEMO_PRICES, delivery } from "@/data/config";
import { useStore } from "@/hooks/useStore";
import { scrollToId } from "@/hooks/useUi";
import { formatPrice, plural } from "@/lib/format";
import {
  buildWhatsAppMessage,
  flavorNames,
  lineTotal,
  shippingPending,
  validateCustomer,
  whatsappUrl,
  type CustomerErrors,
} from "@/lib/order";
import type { CartItem, CustomerData } from "@/lib/types";

type Step = "cart" | "checkout" | "sent";

export function CartDrawer() {
  const store = useStore();
  const { cartOpen, closeCart, items, count, cartNonce } = store;
  const [step, setStep] = useState<Step>("cart");

  // Al abrir, vuelve al carrito (salvo que haya quedado en "enviado" con items)
  useEffect(() => {
    if (cartOpen) setStep((s) => (s === "sent" ? "sent" : "cart"));
  }, [cartOpen]);

  useEffect(() => {
    if (items.length === 0 && step === "checkout") setStep("cart");
  }, [items.length, step]);

  const title = step === "cart" ? "Tu pedido" : step === "checkout" ? "Datos de entrega" : "¡Listo!";

  return (
    <Sheet open={cartOpen} onClose={closeCart} label="Carrito de compras" desktop="side" instanceKey={cartNonce}>
      <div className="relative flex shrink-0 items-center gap-3 px-5 pb-3 pt-4 sm:px-6 sm:pt-6">
        {step === "checkout" && (
          <button
            type="button"
            onClick={() => setStep("cart")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-choco/15 text-mist hover:text-choco-dark"
            aria-label="Volver al carrito"
          >
            <ArrowLeft size={17} />
          </button>
        )}
        <div className="flex-1">
          <h2 className="font-display text-[1.9rem] font-semibold leading-none text-choco-dark">{title}</h2>
          {step === "cart" && count > 0 && (
            <p className="mt-1 text-xs text-mist">
              {count} {plural(count, "producto", "productos")}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={closeCart}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-choco/15 text-mist hover:text-choco-dark"
          aria-label="Cerrar carrito"
        >
          <X size={17} />
        </button>
      </div>

      <Pane key={step}>
        {step === "cart" && <CartStep onContinue={() => setStep("checkout")} />}
        {step === "checkout" && <CheckoutStep onSent={() => setStep("sent")} />}
        {step === "sent" && <SentStep onBack={() => setStep("cart")} />}
      </Pane>
    </Sheet>
  );
}

function Pane({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Paso 1: carrito                                                    */
/* ------------------------------------------------------------------ */

function CartStep({ onContinue }: { onContinue: () => void }) {
  const { items, subtotal, shipping, total, mode, closeCart } = useStore();

  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-beige blur-2xl" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full card text-caramel-deep">
            <IceCreamCone size={34} strokeWidth={1.4} />
          </span>
        </div>
        <p className="mt-6 font-display text-3xl text-choco-dark">Tu pedido está vacío</p>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-mist">
          Elegí una presentación y tus gustos favoritos. Lo armamos en un minuto.
        </p>
        <button
          type="button"
          onClick={() => {
            closeCart();
            window.setTimeout(() => scrollToId("delivery"), 250);
          }}
          className="mt-7 h-12 rounded-full bg-choco px-7 text-sm font-bold text-cream transition hover:bg-choco-dark"
        >
          Armar mi pedido
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 sm:px-6">
        <ul className="flex flex-col gap-2.5">
          {items.map((item) => (
            <CartRow key={item.key} item={item} />
          ))}
        </ul>
      </div>

      <div
        className="shrink-0 border-t border-choco/15 bg-warm px-5 pt-4 backdrop-blur sm:px-6"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <Summary subtotal={subtotal} shipping={shipping} total={total} delivery={mode === "delivery"} />
        <button
          type="button"
          onClick={() => {
            closeCart();
            window.setTimeout(() => scrollToId("delivery"), 250);
          }}
          className="mt-3 h-11 w-full rounded-full border border-choco/20 text-sm font-semibold text-choco transition hover:bg-choco/[0.05]"
        >
          Seguir comprando
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="mt-2.5 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-choco py-3.5 text-[0.9rem] font-bold text-cream shadow-[0_12px_28px_-14px_rgba(84,36,22,0.9)] transition hover:bg-choco-dark active:scale-[0.98]"
        >
          <ShoppingBag size={17} /> Continuar con mis datos
        </button>
      </div>
    </>
  );
}

function CartRow({ item }: { item: CartItem }) {
  const { setQty, removeItem, toast, openOrder } = useStore();
  const [confirming, setConfirming] = useState(false);
  const names = flavorNames(item.flavors);

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-2xl card"
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-[1.45rem] font-semibold leading-tight text-choco-dark">{item.name}</p>
            <p className="text-[0.75rem] text-mist">{formatPrice(item.unitPrice)} c/u</p>
          </div>
          <p className="shrink-0 font-sans text-lg font-semibold tabular-nums text-caramel-deep">{formatPrice(lineTotal(item))}</p>
        </div>

        {names.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {names.map((n) => (
              <span key={n} className="rounded-full bg-choco/[0.05] px-2.5 py-1 text-[0.72rem] text-choco-dark">
                {n}
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => openOrder({ kind: "edit", key: item.key })}
          className="-ml-2 mt-1.5 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-[0.8rem] font-semibold text-caramel-deep transition hover:text-choco-dark"
        >
          <Pencil size={14} /> Cambiar gustos
        </button>

        <div className="mt-1.5 flex items-center justify-between">
          <div className="flex items-center rounded-full border border-choco/15">
            <button
              type="button"
              onClick={() => (item.qty <= 1 ? setConfirming(true) : setQty(item.key, item.qty - 1))}
              className="flex h-9 w-9 items-center justify-center text-choco-dark"
              aria-label="Restar uno"
            >
              <Minus size={15} />
            </button>
            <span className="w-6 text-center text-sm font-semibold tabular-nums">{item.qty}</span>
            <button
              type="button"
              onClick={() => setQty(item.key, item.qty + 1)}
              className="flex h-9 w-9 items-center justify-center text-choco-dark"
              aria-label="Sumar uno"
            >
              <Plus size={15} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[0.75rem] text-mist transition hover:bg-choco/10 hover:text-caramel-deep"
          >
            <Trash2 size={15} /> Eliminar
          </button>
        </div>
      </div>

      {confirming && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-choco/25 bg-choco/[0.08]"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="text-[0.8rem] font-medium text-choco-dark">¿Eliminar este producto?</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="h-9 rounded-full border border-choco/15 px-3.5 text-[0.75rem] font-semibold text-choco-dark"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeItem(item.key);
                    toast({ message: `${item.name} eliminado del pedido` });
                  }}
                  className="h-9 rounded-full bg-choco px-3.5 text-[0.75rem] font-bold text-cream"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </motion.div>
        )}
    </motion.li>
  );
}

function Summary({
  subtotal,
  shipping,
  total,
  delivery: isDelivery,
}: {
  subtotal: number;
  shipping: number;
  total: number;
  delivery: boolean;
}) {
  const pending = shippingPending(isDelivery ? "delivery" : "pickup");
  const missing = !pending && delivery.freeFrom > 0 ? delivery.freeFrom - subtotal : 0;
  return (
    <div className="space-y-1.5 text-sm">
      <div className="flex justify-between text-mist">
        <span>Subtotal</span>
        <span className="tabular-nums text-choco-dark">{formatPrice(subtotal)}</span>
      </div>
      <div className="flex justify-between text-mist">
        <span>{isDelivery ? "Envío" : "Retiro por el local"}</span>
        <span className="tabular-nums text-choco-dark">
          {pending ? "A confirmar" : !isDelivery || shipping === 0 ? "Sin cargo" : formatPrice(shipping)}
        </span>
      </div>
      {isDelivery && missing > 0 && (
        <p className="text-[0.72rem] text-caramel-deep">
          Te faltan {formatPrice(missing)} para el envío sin cargo.
        </p>
      )}
      <div className="flex items-end justify-between pt-1.5">
        <span className="text-[0.8rem] font-semibold text-choco-dark">Total{pending ? " sin envío" : ""}</span>
        <span className="font-sans text-[1.7rem] font-bold leading-none tabular-nums text-choco-dark">
          {formatPrice(total)}
        </span>
      </div>
      {DEMO_PRICES && (
        <p className="text-[0.75rem] text-mist">Precios de demostración. El local confirma el total.</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Paso 2: datos de entrega                                           */
/* ------------------------------------------------------------------ */

function CheckoutStep({ onSent }: { onSent: () => void }) {
  const { items, subtotal, shipping, total, mode, setMode, customer, setCustomer, setClubMember } = useStore();
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [showPreview, setShowPreview] = useState(false);
  const { clubMember } = useStore();
  const message = buildWhatsAppMessage(items, customer, mode, clubMember);

  const update = (field: keyof CustomerData, value: string) => {
    setCustomer({ ...customer, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  };

  const submit = () => {
    const errs = validateCustomer(customer, mode);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const first = Object.keys(errs)[0];
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    window.open(whatsappUrl(brand.whatsapp, message), "_blank", "noopener,noreferrer");
    onSent();
  };

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 sm:px-6">
        {/* Modalidad */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-choco/[0.05] p-1.5 ring-1 ring-choco/10">
          {(
            [
              { id: "delivery", label: "Delivery", hint: delivery.eta || "A tu domicilio", icon: Bike },
              { id: "pickup", label: "Retiro por el local", hint: delivery.pickupEta || "En Virreyes", icon: Store },
            ] as const
          ).map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                aria-pressed={active}
                className={`relative flex flex-col items-center gap-1 rounded-xl px-2 py-3 text-center transition ${
                  active ? "text-cream" : "text-mist hover:text-choco-dark"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mode-pill"
                    className="absolute inset-0 rounded-xl bg-choco"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <m.icon size={18} className="relative" />
                <span className="relative text-[0.8rem] font-bold leading-tight">{m.label}</span>
                <span className={`relative text-[0.68rem] ${active ? "text-cream/75" : "text-mist"}`}>{m.hint}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5">
          <Field id="name" label="Nombre y apellido" error={errors.name}>
            <input
              id="field-name"
              className="field"
              value={customer.name}
              onChange={(e) => update("name", e.target.value)}
              autoComplete="name"
              placeholder="Ej: Sofía Martínez"
              aria-invalid={!!errors.name}
            />
          </Field>
          <Field id="whatsapp" label="Número de WhatsApp" error={errors.whatsapp}>
            <input
              id="field-whatsapp"
              className="field"
              value={customer.whatsapp}
              onChange={(e) => update("whatsapp", e.target.value)}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Ej: 11 2345 6789"
              aria-invalid={!!errors.whatsapp}
            />
          </Field>

          {mode === "delivery" && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="grid grid-cols-1 gap-3.5">
                  <Field id="address" label="Calle" error={errors.address}>
                    <input
                      id="field-address"
                      className="field"
                      value={customer.address}
                      onChange={(e) => update("address", e.target.value)}
                      autoComplete="address-line1"
                      placeholder="Ej: Av. Avellaneda"
                      aria-invalid={!!errors.address}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field id="number" label="Altura" error={errors.number}>
                      <input
                        id="field-number"
                        className="field"
                        value={customer.number}
                        onChange={(e) => update("number", e.target.value)}
                        inputMode="numeric"
                        placeholder="Ej: 1234"
                        aria-invalid={!!errors.number}
                      />
                    </Field>
                    <Field id="apartment" label="Piso / depto" optional>
                      <input
                        id="field-apartment"
                        className="field"
                        value={customer.apartment}
                        onChange={(e) => update("apartment", e.target.value)}
                        placeholder="Ej: 3° B"
                      />
                    </Field>
                  </div>
                  <Field id="betweenStreets" label="Entre calles" optional>
                    <input
                      id="field-betweenStreets"
                      className="field"
                      value={customer.betweenStreets}
                      onChange={(e) => update("betweenStreets", e.target.value)}
                      placeholder="Ej: Las Piedras y Belgrano"
                    />
                  </Field>
                  <Field id="reference" label="Referencias para el repartidor" optional>
                    <input
                      id="field-reference"
                      className="field"
                      value={customer.reference}
                      onChange={(e) => update("reference", e.target.value)}
                      placeholder="Ej: portón negro, tocar timbre 2"
                    />
                  </Field>
                </div>
              </motion.div>
            )}

          {mode === "pickup" && (
            <a
              href={brand.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 rounded-2xl card p-4 text-sm text-choco-dark"
            >
              <MapPin size={18} className="mt-0.5 shrink-0 text-caramel-deep" />
              <span>
                <span className="block font-semibold">Retirás en el local</span>
                <span className="text-mist">{brand.address}</span>
              </span>
            </a>
          )}

          <Field id="notes" label="Observaciones del pedido" optional>
            <textarea
              id="field-notes"
              className="field min-h-[84px] resize-none"
              value={customer.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Ej: sin cucharitas, cambio de $20.000…"
            />
          </Field>
        </div>

        <ClubCheckout onMember={setClubMember} />

        {/* Resumen */}
        <div className="mt-6 rounded-2xl card p-4">
          <p className="mb-3 font-display text-xl font-semibold text-choco-dark">Resumen</p>
          <ul className="mb-4 space-y-2.5 text-sm">
            {items.map((i) => (
              <li key={i.key} className="flex justify-between gap-3">
                <span className="min-w-0 text-choco-dark">
                  {i.qty} x {i.name}
                  {i.flavors.length > 0 && (
                    <span className="block text-[0.78rem] text-mist">{flavorNames(i.flavors).join(", ")}</span>
                  )}
                </span>
                <span className="shrink-0 tabular-nums text-choco-dark">{formatPrice(lineTotal(i))}</span>
              </li>
            ))}
          </ul>
          <div className="gold-rule mb-3" />
          <Summary subtotal={subtotal} shipping={shipping} total={total} delivery={mode === "delivery"} />
        </div>

        {/* Vista previa del mensaje */}
        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="mt-4 flex w-full items-center justify-between rounded-2xl border border-choco/15 px-4 py-3 text-left text-[0.8rem] text-mist transition hover:text-choco-dark"
          aria-expanded={showPreview}
        >
          Ver el mensaje que se va a enviar
          <ChevronDown size={16} className={`transition-transform ${showPreview ? "rotate-180" : ""}`} />
        </button>
          {showPreview && (
            <motion.pre
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 overflow-hidden whitespace-pre-wrap break-words rounded-2xl bg-[#E7F7E4] p-4 font-sans text-[0.78rem] leading-relaxed text-[#17351f] ring-1 ring-wa/20"
            >
              {message}
            </motion.pre>
          )}
      </div>

      <div
        className="shrink-0 border-t border-choco/15 bg-warm px-5 pt-4 backdrop-blur sm:px-6"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={submit}
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-wa px-5 py-3.5 text-[0.82rem] font-extrabold uppercase tracking-[0.01em] sm:py-4 sm:text-[0.9rem] text-[#062b14] shadow-[0_12px_32px_-12px_rgba(37,211,102,0.8)] transition hover:brightness-105 active:scale-[0.98]"
        >
          <WhatsAppIcon size={20} className="shrink-0" /> Finalizar pedido por WhatsApp
        </button>
        <p className="mt-2.5 text-center text-[0.7rem] leading-snug text-mist">
          Se abre WhatsApp con tu pedido listo. El pedido se confirma cuando envíes el mensaje.
        </p>
      </div>
    </>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={`field-${id}`} className="mb-1.5 flex items-center justify-between text-[0.78rem] font-semibold text-choco-dark">
        {label}
        {optional && <span className="font-normal text-mist">Opcional</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-[0.78rem] font-medium text-[#a3261b]">{error}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Paso 3: enviado a WhatsApp                                         */
/* ------------------------------------------------------------------ */

function SentStep({ onBack }: { onBack: () => void }) {
  const { items, customer, mode, clearCart, closeCart } = useStore();
  const { clubMember } = useStore();
  const message = buildWhatsAppMessage(items, customer, mode, clubMember);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-7 pb-12 text-center">
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-wa/15 text-wa ring-1 ring-wa/30"
      >
        <CheckCircle2 size={38} strokeWidth={1.5} />
      </motion.span>
      <p className="mt-6 font-display text-[2rem] leading-tight text-choco-dark">Abrimos WhatsApp con tu pedido</p>
      <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist">
        Tu pedido se confirma cuando envíes el mensaje. {brand.name} te va a responder por ahí con la confirmación.
      </p>

      <div className="mt-8 flex w-full max-w-xs flex-col gap-2.5">
        {items.length > 0 && (
          <a
            href={whatsappUrl(brand.whatsapp, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-wa text-sm font-bold text-[#062b14]"
          >
            <WhatsAppIcon size={18} /> Volver a abrir WhatsApp
          </a>
        )}
        <button
          type="button"
          onClick={() => {
            clearCart();
            onBack();
            closeCart();
          }}
          className="h-12 rounded-full border border-choco/15 text-sm font-semibold text-choco-dark transition hover:bg-choco/[0.05]"
        >
          Ya lo envié · Vaciar carrito
        </button>
        <button type="button" onClick={onBack} className="h-10 text-[0.8rem] text-mist hover:text-choco-dark">
          Volver al pedido
        </button>
      </div>
    </div>
  );
}

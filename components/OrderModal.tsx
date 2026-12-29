"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Check, ChevronRight, Minus, Plus, Search, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Sheet } from "@/components/Sheet";
import { SmartImage } from "@/components/SmartImage";
import { categories, flavors } from "@/data/flavors";
import { presentations } from "@/data/products";
import { promotions } from "@/data/promotions";
import { useStore } from "@/hooks/useStore";
import { formatPrice, normalize, plural } from "@/lib/format";
import { flavorName } from "@/lib/order";
import type { CartItem, FlavorCategory, ItemKind, OrderRequest } from "@/lib/types";

interface Target {
  kind: ItemKind;
  id: string;
  name: string;
  price: number;
  maxFlavors: number;
  allowed?: FlavorCategory[];
  subtitle: string;
}

function resolveTarget(kind: ItemKind, id: string): Target | null {
  if (kind === "promo") {
    const p = promotions.find((x) => x.id === id);
    if (!p) return null;
    return {
      kind,
      id,
      name: p.title,
      price: p.price,
      maxFlavors: p.maxFlavors,
      allowed: p.allowedCategories,
      subtitle: p.includes.join(" · "),
    };
  }
  const p = presentations.find((x) => x.id === id);
  if (!p) return null;
  return { kind, id, name: p.name, price: p.price, maxFlavors: p.maxFlavors, subtitle: p.description };
}

function initialState(
  order: OrderRequest,
  items: CartItem[],
): { target: Target | null; selected: string[]; qty: number } {
  if (order.kind === "choose") return { target: null, selected: order.preset ?? [], qty: 1 };
  if (order.kind === "edit") {
    const item = items.find((i) => i.key === order.key);
    if (!item) return { target: null, selected: [], qty: 1 };
    return { target: resolveTarget(item.kind, item.refId), selected: item.flavors, qty: item.qty };
  }
  const t = resolveTarget(order.kind, order.id);
  const preset = (order.preset ?? []).filter((fid) => {
    const f = flavors.find((x) => x.id === fid);
    return f && (!t?.allowed || t.allowed.includes(f.category));
  });
  return { target: t, selected: t ? preset.slice(0, t.maxFlavors) : [], qty: 1 };
}

export function OrderModal() {
  const { order, orderNonce, closeOrder } = useStore();
  // Conserva el último pedido para que el contenido no desaparezca durante la animación de cierre.
  const last = useRef<OrderRequest | null>(order);
  if (order) last.current = order;

  return (
    <Sheet open={!!order} onClose={closeOrder} label="Armá tu pedido" desktop="center" instanceKey={orderNonce}>
      {last.current && <OrderFlow order={last.current} />}
    </Sheet>
  );
}

function OrderFlow({ order }: { order: OrderRequest }) {
  const { closeOrder, addItem, updateItem, toast, openCart, items } = useStore();
  const [init] = useState(() => initialState(order, items));
  const [target, setTarget] = useState<Target | null>(init.target);
  const [selected, setSelected] = useState<string[]>(init.selected);
  const [qty, setQty] = useState(init.qty);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<"todos" | FlavorCategory>("todos");
  const cameFromChooser = order.kind === "choose";
  const editing = order.kind === "edit";

  const available = useMemo(() => {
    const q = normalize(query);
    return flavors.filter(
      (f) =>
        (!target?.allowed || target.allowed.includes(f.category)) &&
        (cat === "todos" || f.category === cat) &&
        (!q || normalize(f.name).includes(q)),
    );
  }, [target, cat, query]);

  const visibleCategories = categories.filter((c) => !target?.allowed || target.allowed.includes(c.id));

  const choosePresentation = (id: string) => {
    const t = resolveTarget("presentation", id);
    if (!t) return;
    setTarget(t);
    setSelected((prev) => prev.slice(0, t.maxFlavors));
  };

  const toggle = (id: string) => {
    if (!target) return;
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
      return;
    }
    if (selected.length >= target.maxFlavors) {
      toast({
        message: `Ya elegiste ${target.maxFlavors} ${plural(target.maxFlavors, "gusto", "gustos")}. Quitá uno para cambiarlo.`,
        tone: "warning",
      });
      return;
    }
    setSelected([...selected, id]);
  };

  const confirm = () => {
    if (!target || selected.length === 0) return;
    const item = {
      kind: target.kind,
      refId: target.id,
      name: target.name,
      unitPrice: target.price,
      qty,
      flavors: selected,
    };
    if (order.kind === "edit") {
      updateItem(order.key, item);
      toast({ message: `Actualizamos tu ${target.name}`, tone: "success" });
      openCart();
      return;
    }
    addItem(item);
    toast({
      message: `${qty} x ${target.name} agregado al pedido`,
      tone: "success",
      action: { label: "Ver pedido", onClick: openCart },
    });
    closeOrder();
  };

  const full = target ? selected.length >= target.maxFlavors : false;
  const presetName = order.kind === "choose" && order.preset?.[0] ? flavorName(order.preset[0]) : null;

  return (
    <>
      {/* Encabezado */}
      <div className="relative flex shrink-0 items-start gap-3 px-4 pb-3 pt-3 sm:px-6 sm:pb-4 sm:pt-6">
        {target && cameFromChooser && (
          <button
            type="button"
            onClick={() => setTarget(null)}
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-choco/15 text-mist hover:text-choco-dark"
            aria-label="Volver a elegir formato"
          >
            <ArrowLeft size={17} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[0.8rem] font-semibold text-caramel-deep">
            {editing ? "Cambiar gustos" : target ? (target.kind === "promo" ? "Promoción" : "Elegí tus gustos") : "Elegí la presentación"}
          </p>
          <h2 className="mt-1 font-display text-[1.6rem] sm:mt-1.5 sm:text-[1.9rem] font-semibold leading-none text-choco-dark">
            {target ? target.name : "¿Cómo lo querés?"}
          </h2>
          <p className={`mt-1.5 text-[0.85rem] leading-snug text-mist ${target ? "hidden sm:block" : ""}`}>
            {target
              ? target.subtitle
              : presetName
                ? `Elegí la presentación y sumamos ${presetName} a tus gustos.`
                : "Elegí cómo querés tu helado."}
          </p>
        </div>
        <button
          type="button"
          onClick={closeOrder}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-choco/15 text-mist hover:text-choco-dark"
          aria-label="Cerrar"
        >
          <X size={17} />
        </button>
      </div>

      {!target ? (
          /* ---------- Paso 1: formato ---------- */
          <motion.div
            key="formats"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className="min-h-0 flex-1 overflow-y-auto px-5 pb-8 sm:px-6"
          >
            <ul className="flex flex-col gap-2.5">
              {presentations.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => choosePresentation(p.id)}
                    className="group flex w-full items-center gap-4 rounded-2xl card p-3 text-left transition hover:border-gold/40 active:scale-[0.99]"
                  >
                    <SmartImage image={p.image} alt="" width={160} ratio={1} sizes="64px" className="h-16 w-16 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-display text-2xl font-semibold leading-none text-choco-dark">{p.name}</span>
                        {p.badge && (
                          <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[0.7rem] font-bold text-caramel-deep">
                            {p.badge}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-[0.78rem] text-mist">
                        Hasta {p.maxFlavors} gustos
                      </span>
                    </span>
                    <span className="font-sans text-lg font-semibold text-caramel-deep">{formatPrice(p.price)}</span>
                    <ChevronRight size={18} className="text-mist transition group-hover:translate-x-0.5 group-hover:text-choco-dark" />
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : (
          /* ---------- Paso 2: gustos ---------- */
          <motion.div
            key="flavors"
            initial={cameFromChooser ? { opacity: 0, x: 20 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* Selección actual */}
            <div className="shrink-0 border-y border-choco/15 bg-choco/[0.05] px-4 py-2.5 sm:px-6 sm:py-3.5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.82rem] font-semibold text-choco-dark">
                  Elegí hasta {target.maxFlavors} {plural(target.maxFlavors, "gusto", "gustos")}
                </p>
                <span
                  className={`rounded-full px-2.5 py-1 text-[0.72rem] font-bold tabular-nums ${
                    full ? "bg-choco text-cream" : "bg-choco/[0.05] text-mist"
                  }`}
                >
                  {selected.length}/{target.maxFlavors}
                </span>
              </div>
              <div className="mt-2.5 flex min-h-9 flex-wrap gap-2">
                  {selected.length === 0 && (
                    <p className="py-1.5 text-[0.8rem] text-mist">Todavía no elegiste gustos.</p>
                  )}
                  {selected.map((id) => (
                    <motion.button
                      key={id}
                      type="button"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => toggle(id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-beige/60 pl-3.5 pr-2 text-[0.8rem] font-semibold text-choco ring-1 ring-choco/35"
                      aria-label={`Quitar ${flavorName(id)}`}
                    >
                      {flavorName(id)}
                      <X size={14} />
                    </motion.button>
                  ))}
              </div>
            </div>

            {/* Buscador + categorías */}
            <div className="shrink-0 px-4 pt-2.5 sm:px-6 sm:pt-3.5">
              <label className="relative block">
                <span className="sr-only">Buscar gusto</span>
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar gusto…"
                  className="field !rounded-full !py-2 !pl-10"
                />
              </label>
              {visibleCategories.length > 1 && (
                <div className="no-scrollbar -mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
                  {[{ id: "todos" as const, short: "Todos" }, ...visibleCategories].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCat(c.id)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                        cat === c.id ? "bg-choco text-cream" : "border border-choco/15 text-mist hover:text-choco-dark"
                      }`}
                    >
                      {c.short}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Lista de gustos */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-2.5 sm:px-6">
              {available.length === 0 ? (
                <p className="py-10 text-center text-sm text-mist">No hay gustos con ese nombre.</p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {available.map((f) => {
                    const isOn = selected.includes(f.id);
                    const disabled = !isOn && full;
                    return (
                      <li key={f.id}>
                        <button
                          type="button"
                          onClick={() => toggle(f.id)}
                          aria-pressed={isOn}
                          className={`flex w-full items-center gap-3 rounded-2xl border p-2 pr-3 text-left transition-all duration-200 active:scale-[0.98] ${
                            isOn
                              ? "border-choco/60 bg-choco/[0.1]"
                              : disabled
                                ? "border-choco/15 opacity-45"
                                : "border-choco/12 bg-white hover:border-caramel/60"
                          }`}
                        >
                          <SmartImage image={f.image} alt="" width={120} ratio={1} sizes="48px" className="h-12 w-12 shrink-0 rounded-xl" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.9rem] font-semibold text-choco-dark">{f.name}</span>
                            <span className="block text-[0.75rem] text-mist">
                              {categories.find((c) => c.id === f.category)?.short}
                            </span>
                          </span>
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                              isOn ? "border-choco bg-choco text-cream" : "border-choco/30"
                            }`}
                          >
                            {isOn && <Check size={14} strokeWidth={3} />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Barra inferior */}
            <div
              className="shrink-0 border-t border-choco/15 bg-warm px-4 pt-3 backdrop-blur sm:px-6 sm:pt-3.5"
              style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center rounded-full border border-choco/15">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-10 items-center justify-center text-choco-dark disabled:opacity-30"
                    disabled={qty <= 1}
                    aria-label="Restar uno"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-6 text-center font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(99, q + 1))}
                    className="flex h-11 w-10 items-center justify-center text-choco-dark"
                    aria-label="Sumar uno"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={confirm}
                  disabled={selected.length === 0}
                  className="flex h-12 min-w-0 flex-1 items-center justify-between gap-2 whitespace-nowrap rounded-full bg-choco px-4 text-[0.85rem] font-bold text-cream shadow-[0_12px_28px_-14px_rgba(84,36,22,0.9)] transition-all hover:bg-choco-dark active:scale-[0.98] disabled:bg-choco/[0.05] disabled:text-mist disabled:shadow-none"
                >
                  <span>{selected.length === 0 ? "Elegí un gusto" : editing ? "Guardar" : "Agregar"}</span>
                  <span className="tabular-nums">{formatPrice(target.price * qty)}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
    </>
  );
}

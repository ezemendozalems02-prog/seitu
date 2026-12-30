"use client";

import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, CustomerData, DeliveryMode, OrderRequest } from "@/lib/types";
import {
  addToCart,
  cartSubtotal,
  emptyCustomer,
  itemCount,
  replaceItem,
  sanitizeCart,
  setItemQty,
  shippingCost,
} from "@/lib/order";
import { applyCatalog } from "@/lib/catalog";

const STORAGE_KEY = "sei-tu-virreyes:cart:v1";

export interface Toast {
  id: number;
  message: string;
  tone?: "default" | "success" | "warning";
  action?: { label: string; onClick: () => void };
}

interface StoreValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  bump: number;
  mode: DeliveryMode;
  setMode: (m: DeliveryMode) => void;
  customer: CustomerData;
  setCustomer: (c: CustomerData) => void;
  /** Número de socio identificado en el checkout (vacío = ninguno). No suma puntos. */
  clubMember: string;
  setClubMember: (code: string) => void;
  addItem: (input: Omit<CartItem, "key">) => void;
  updateItem: (key: string, input: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;

  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  order: OrderRequest | null;
  orderNonce: number;
  cartNonce: number;
  openOrder: (req: OrderRequest) => void;
  closeOrder: () => void;

  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [bump, setBump] = useState(0);
  const [mode, setMode] = useState<DeliveryMode>("delivery");
  const [customer, setCustomer] = useState<CustomerData>(emptyCustomer);
  const [cartOpen, setCartOpen] = useState(false);
  const [clubMember, setClubMember] = useState("");
  const [order, setOrder] = useState<OrderRequest | null>(null);
  const [orderNonce, setOrderNonce] = useState(0);
  const [cartNonce, setCartNonce] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const [catalogKey, setCatalogKey] = useState(0);

  // Carga el carrito guardado (localStorage) una vez montado.
  useEffect(() => {
    // Cambios del panel de ejemplo: si los hay, se vuelve a montar la página con la carta nueva.
    if (applyCatalog()) setCatalogKey(1);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: unknown; mode?: unknown };
        setItems(sanitizeCart(parsed.items));
        if (parsed.mode === "pickup" || parsed.mode === "delivery") setMode(parsed.mode);
      }
    } catch {
      /* almacenamiento no disponible: el carrito funciona igual en memoria */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, mode }));
    } catch {
      /* ignorar */
    }
  }, [items, mode, hydrated]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = ++toastId.current;
      setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
      window.setTimeout(() => dismissToast(id), t.action ? 4200 : 2600);
    },
    [dismissToast],
  );

  const addItem = useCallback((input: Omit<CartItem, "key">) => {
    setItems((prev) => addToCart(prev, input));
    setBump((b) => b + 1);
  }, []);

  const updateItem = useCallback((key: string, input: Omit<CartItem, "key">) => {
    setItems((prev) => replaceItem(prev, key, input));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) => setItemQty(prev, key, qty));
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<StoreValue>(() => {
    const subtotal = cartSubtotal(items);
    const shipping = shippingCost(mode, subtotal);
    return {
      items,
      hydrated,
      count: itemCount(items),
      subtotal,
      shipping,
      total: subtotal + shipping,
      bump,
      mode,
      setMode,
      customer,
      setCustomer,
      clubMember,
      setClubMember,
      addItem,
      updateItem,
      setQty,
      removeItem,
      clearCart,
      cartOpen,
      openCart: () => {
        setOrder(null);
        setCartNonce((n) => n + 1);
        setCartOpen(true);
      },
      closeCart: () => setCartOpen(false),
      order,
      orderNonce,
      cartNonce,
      openOrder: (req) => {
        setCartOpen(false);
        setOrderNonce((n) => n + 1);
        setOrder(req);
      },
      closeOrder: () => setOrder(null),
      toasts,
      toast,
      dismissToast,
    };
  }, [items, hydrated, bump, mode, customer, clubMember, cartOpen, order, orderNonce, cartNonce, toasts, addItem, updateItem, setQty, removeItem, clearCart, toast, dismissToast]);

  return <StoreContext.Provider value={value}>
      <Fragment key={catalogKey}>{children}</Fragment>
    </StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de <StoreProvider>");
  return ctx;
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { LoyaltyError } from "@/lib/loyalty-engine";
import { isLoyaltyKey, loadState, saveState, seedState } from "@/lib/loyalty-storage";
import type { LoyaltyState } from "@/types/loyalty";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
export type Run = <T>(op: (s: LoyaltyState) => { state: LoyaltyState; value: T }) => Result<T>;

export function useLoyalty() {
  const [state, setState] = useState<LoyaltyState | null>(null);

  useEffect(() => {
    setState(loadState());
    const sync = (e: StorageEvent) => isLoyaltyKey(e.key) && setState(loadState());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  // Cada operación parte de lo último guardado, para no pisar cambios de otra pestaña.
  const run: Run = useCallback((op) => {
    try {
      const r = op(loadState());
      if (!saveState(r.state)) return { ok: false, error: "No se pudo guardar en este navegador." };
      setState(r.state);
      return { ok: true, value: r.value };
    } catch (e) {
      if (e instanceof LoyaltyError) return { ok: false, error: e.message };
      throw e;
    }
  }, []);

  const reset = useCallback(() => {
    const s = seedState();
    saveState(s);
    setState(s);
  }, []);

  return { state, run, reset };
}

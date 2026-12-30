"use client";

import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { btnGold } from "@/components/loyalty/ui";
import { findByDni } from "@/lib/loyalty-engine";
import type { LoyaltyState, Member } from "@/types/loyalty";

export function MemberLogin({ state, onFound, onRegister }: { state: LoyaltyState; onFound: (m: Member) => void; onRegister: (dni: string) => void }) {
  const [dni, setDni] = useState("");
  const [missing, setMissing] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const m = findByDni(state, dni);
    if (m) onFound(m);
    else setMissing(true);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-xs font-bold text-gold">
        INGRESÁ TU DNI
        <input
          className="field mt-1.5 text-center text-lg"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={dni}
          onChange={(e) => {
            setDni(e.target.value);
            setMissing(false);
          }}
          required
        />
      </label>
      <button type="submit" className={`${btnGold} w-full`}>
        <Search size={17} /> CONSULTAR MIS PUNTOS
      </button>
      {missing && (
        <p role="alert" className="text-sm text-beige">
          No encontramos un socio con ese DNI.{" "}
          <button type="button" onClick={() => onRegister(dni)} className="font-bold text-cream underline underline-offset-4">
            Registrate gratis
          </button>
        </p>
      )}
    </form>
  );
}

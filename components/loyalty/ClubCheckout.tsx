"use client";

import { Crown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { balance, findByDni, memberCode } from "@/lib/loyalty-engine";
import { loadState } from "@/lib/loyalty-storage";

/** Identificación opcional en el checkout. No acredita puntos: eso lo hace el local al cobrar. */
export function ClubCheckout({ onMember }: { onMember: (code: string) => void }) {
  const [dni, setDni] = useState("");
  const [result, setResult] = useState<{ name: string; points: number; code: string } | "none" | null>(null);

  const search = () => {
    const state = loadState();
    const m = findByDni(state, dni);
    setResult(m ? { name: m.firstName, points: balance(state, m.id), code: memberCode(m.number) } : "none");
    onMember(m ? memberCode(m.number) : "");
  };

  return (
    <div className="mt-5 rounded-2xl border border-gold/60 bg-cream p-4">
      <p className="flex items-center gap-2 font-display text-lg font-semibold text-choco">
        <Crown size={18} className="text-caramel" /> ¿Sos parte de Sei Tu Club?
      </p>
      <div className="mt-2 flex gap-2">
        <input
          className="field min-w-0"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          aria-label="DNI de socio (opcional)"
          placeholder="Tu DNI (opcional)"
          value={dni}
          onChange={(e) => {
            setDni(e.target.value);
            setResult(null);
            onMember("");
          }}
          onKeyDown={(e) => e.key === "Enter" && search()}
        />
        <button type="button" onClick={search} disabled={!dni.trim()} className="shrink-0 rounded-full bg-choco px-4 text-sm font-bold text-cream disabled:opacity-45">
          Buscar
        </button>
      </div>
      {result === "none" && (
        <p className="mt-2 text-sm">
          No encontramos tu cuenta.{" "}
          <Link href="/club" className="font-bold underline">
            Sumate al club
          </Link>
        </p>
      )}
      {result && result !== "none" && (
        <p className="mt-2 text-sm" role="status">
          ¡Hola, {result.name}! Tenés <strong>{result.points.toLocaleString("es-AR")} puntos</strong>. Los puntos de este pedido se suman cuando el local confirma el pago.
        </p>
      )}
    </div>
  );
}

"use client";

import { X } from "lucide-react";
import { Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { useEscape, useLockBody } from "@/hooks/useUi";

export const manrope = Manrope({ subsets: ["latin"], display: "swap" });

export const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition active:scale-[0.98] disabled:opacity-45 disabled:active:scale-100";
export const btnPrimary = `${btn} bg-choco text-cream hover:bg-choco-dark`;
export const btnGold = `${btn} bg-gold text-choco-dark hover:bg-beige`;
export const btnGhost = `${btn} border border-choco/25 text-choco hover:bg-choco/5`;

export const dateLabel = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
export const num = (n: number) => n.toLocaleString("es-AR");

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useLockBody(true);
  useEscape(true, onClose);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-choco-dark/75 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[92svh] w-full max-w-md overflow-y-auto rounded-t-[1.75rem] bg-warm p-6 text-choco-dark sm:rounded-[1.75rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-choco">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-mist hover:bg-choco/5">
            <X size={20} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-choco">
      {label}
      <span className="mt-1.5 block font-normal text-choco-dark">{children}</span>
      {error && (
        <span role="alert" className="mt-1 block text-[0.8rem] font-medium text-[#a3261b]">
          {error}
        </span>
      )}
    </label>
  );
}

export function Loading() {
  return (
    <div className="flex min-h-[60svh] items-center justify-center" role="status" aria-label="Cargando">
      <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-choco/20 border-t-choco" />
    </div>
  );
}

export const movementLabel = { compra: "Compra", canje: "Canje", reversion: "Reversión", ajuste: "Ajuste administrativo" } as const;

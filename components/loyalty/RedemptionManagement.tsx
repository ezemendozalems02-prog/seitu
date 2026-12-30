"use client";

import { useState, type FormEvent } from "react";
import { btnGhost, btnPrimary, dateLabel, Field } from "@/components/loyalty/ui";
import type { Run } from "@/hooks/useLoyalty";
import { useStore } from "@/hooks/useStore";
import { cancelRedemption, fullName, useRedemption as consumeRedemption } from "@/lib/loyalty-engine";
import type { LoyaltyState } from "@/types/loyalty";

/** Lista de canjes con validación de código. Con `memberId` muestra solo los de ese socio. */
export function RedemptionManagement({ state, run, memberId }: { state: LoyaltyState; run: Run; memberId?: string }) {
  const { toast } = useStore();
  const [code, setCode] = useState("");
  const now = new Date().toISOString();
  const list = state.redemptions.filter((r) => !memberId || r.memberId === memberId).reverse();

  const use = (value: string) => {
    const r = run((s) => consumeRedemption(s, value));
    toast(r.ok ? { message: `${r.value.code} marcado como utilizado`, tone: "success" } : { message: r.error, tone: "warning" });
    if (r.ok) setCode("");
  };

  return (
    <div>
      {!memberId && (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            use(code);
          }}
          className="card mb-4 space-y-3 rounded-2xl p-4"
        >
          <Field label="Validar un código de canje">
            <input className="field uppercase" name="code" placeholder="STC-000000" value={code} onChange={(e) => setCode(e.target.value)} required autoComplete="off" />
          </Field>
          <button type="submit" className={`${btnPrimary} w-full`}>
            Validar y marcar como usado
          </button>
        </form>
      )}
      {!list.length && <p className="card rounded-2xl p-5 text-center text-mist">No hay canjes.</p>}
      <ul className="space-y-2">
        {list.map((r) => {
          const m = state.members.find((x) => x.id === r.memberId);
          const expired = r.status === "pendiente" && r.expiresAt < now;
          return (
            <li key={r.code} className="card rounded-2xl px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-choco">{r.code}</p>
                  <p className="text-sm">
                    {r.rewardName}
                    {!memberId && m && ` · ${fullName(m)}`}
                  </p>
                  <p className="text-xs text-mist">
                    Canjeado {dateLabel(r.createdAt)} · {r.usedAt ? `usado ${dateLabel(r.usedAt)}` : `vence ${dateLabel(r.expiresAt)}`}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${r.status === "pendiente" && !expired ? "bg-gold text-choco-dark" : "bg-choco/10 text-mist"}`}>
                  {expired ? "vencido" : r.status}
                </span>
              </div>
              {r.status === "pendiente" && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {!expired && (
                    <button type="button" className={`${btnPrimary} !h-10`} onClick={() => use(r.code)}>
                      Marcar usado
                    </button>
                  )}
                  <button
                    type="button"
                    className={`${btnGhost} !h-10`}
                    onClick={() => {
                      if (!window.confirm(`¿Anular ${r.code} y devolver los puntos?`)) return;
                      const res = run((s) => cancelRedemption(s, r.code));
                      toast(res.ok ? { message: "Canje anulado y puntos devueltos", tone: "success" } : { message: res.error, tone: "warning" });
                    }}
                  >
                    Anular
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

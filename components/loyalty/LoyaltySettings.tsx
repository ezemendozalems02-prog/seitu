"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { btnGhost, btnPrimary, Field } from "@/components/loyalty/ui";
import type { Run } from "@/hooks/useLoyalty";
import { useStore } from "@/hooks/useStore";
import { updateConfig } from "@/lib/loyalty-engine";
import type { LoyaltyConfig, LoyaltyState, Reward } from "@/types/loyalty";

const int = (v: string) => Number(v.replace(/\D/g, "").slice(0, 9));

export function LoyaltySettings({ state, run }: { state: LoyaltyState; run: Run }) {
  const { toast } = useStore();
  const [c, setC] = useState<LoyaltyConfig>(() => JSON.parse(JSON.stringify(state.config)));
  const reward = (id: string, change: Partial<Reward>) => setC({ ...c, rewards: c.rewards.map((r) => (r.id === id ? { ...r, ...change } : r)) });

  const number = (label: string, key: "pesos" | "points" | "minPurchase" | "rewardValidityDays") => (
    <Field label={label}>
      <input className="field" name={key} inputMode="numeric" value={c[key]} onChange={(e) => setC({ ...c, [key]: int(e.target.value) })} />
    </Field>
  );

  const save = (e: FormEvent) => {
    e.preventDefault();
    const r = run((s) => updateConfig(s, c));
    toast(r.ok ? { message: "Reglas guardadas", tone: "success" } : { message: r.error, tone: "warning" });
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <h2 className="font-display text-2xl font-semibold text-choco">CONFIGURACIÓN DEL PROGRAMA</h2>
      <section className="card grid grid-cols-2 gap-3 rounded-2xl p-4">
        {number("Puntos que se otorgan", "points")}
        {number("Por cada $", "pesos")}
        {number("Compra mínima ($)", "minPurchase")}
        {number("Vigencia del canje (días)", "rewardValidityDays")}
        <div className="col-span-2 space-y-3">
          <Field label="Condiciones de acumulación">
            <textarea className="field" rows={3} value={c.earnTerms} onChange={(e) => setC({ ...c, earnTerms: e.target.value })} />
          </Field>
          <Field label="Condiciones de canje">
            <textarea className="field" rows={3} value={c.redeemTerms} onChange={(e) => setC({ ...c, redeemTerms: e.target.value })} />
          </Field>
        </div>
      </section>

      <section className="card space-y-3 rounded-2xl p-4">
        <h3 className="font-display text-xl font-semibold text-choco">Niveles</h3>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-[#542416]" checked={c.levelsEnabled} onChange={(e) => setC({ ...c, levelsEnabled: e.target.checked })} />
          Usar niveles
        </label>
        <Field label="Se calculan por">
          <select className="field" value={c.levelBasis} onChange={(e) => setC({ ...c, levelBasis: e.target.value as LoyaltyConfig["levelBasis"] })}>
            <option value="puntos">Puntos acumulados</option>
            <option value="gasto">Gasto histórico ($)</option>
          </select>
        </Field>
        {c.levels.map((l, i) => {
          const set = (change: Partial<typeof l>) => setC({ ...c, levels: c.levels.map((x, j) => (j === i ? { ...x, ...change } : x)) });
          return (
            <div key={l.id} className="grid grid-cols-[1fr_2fr] gap-2">
              <Field label={`${l.name} desde`}>
                <input className="field" inputMode="numeric" value={l.min} disabled={i === 0} onChange={(e) => set({ min: int(e.target.value) })} />
              </Field>
              <Field label="Beneficio">
                <input className="field" value={l.benefit} onChange={(e) => set({ benefit: e.target.value })} />
              </Field>
            </div>
          );
        })}
      </section>

      <section className="space-y-2">
        <h3 className="font-display text-xl font-semibold text-choco">Recompensas</h3>
        {c.rewards.map((r) => (
          <div key={r.id} className="card grid grid-cols-[2fr_1fr] gap-2 rounded-2xl p-3">
            <Field label="Nombre">
              <input className="field" value={r.name} onChange={(e) => reward(r.id, { name: e.target.value })} />
            </Field>
            <Field label="Puntos">
              <input className="field" inputMode="numeric" value={r.cost} onChange={(e) => reward(r.id, { cost: int(e.target.value) })} />
            </Field>
            <div className="col-span-2">
              <Field label="Descripción">
                <input className="field" value={r.description} onChange={(e) => reward(r.id, { description: e.target.value })} />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[#542416]" checked={r.active} onChange={(e) => reward(r.id, { active: e.target.checked })} />
              Disponible
            </label>
            <button type="button" className="inline-flex h-10 items-center justify-end gap-1.5 text-sm text-[#a3261b]" aria-label={`Eliminar ${r.name}`} onClick={() => setC({ ...c, rewards: c.rewards.filter((x) => x.id !== r.id) })}>
              <Trash2 size={16} /> Eliminar
            </button>
          </div>
        ))}
        <button
          type="button"
          className={btnGhost}
          onClick={() =>
            setC({
              ...c,
              rewards: [...c.rewards, { id: `prod-${Date.now()}`, name: "Nueva recompensa", description: "Describí el beneficio.", cost: 1000, kind: "producto", image: "1555992643-0c053cbd87e1", active: true }],
            })
          }
        >
          <Plus size={17} /> Agregar recompensa
        </button>
      </section>

      <button type="submit" className={`${btnPrimary} sticky bottom-3 w-full shadow-xl`}>
        Guardar cambios
      </button>
    </form>
  );
}

"use client";

import { PartyPopper } from "lucide-react";
import { useState } from "react";
import { btnGhost, btnPrimary, dateLabel, Modal, num } from "@/components/loyalty/ui";
import { SmartImage } from "@/components/SmartImage";
import type { Run } from "@/hooks/useLoyalty";
import { useStore } from "@/hooks/useStore";
import { balance, redeemReward } from "@/lib/loyalty-engine";
import type { LoyaltyState, Redemption, Reward } from "@/types/loyalty";

export function RewardsCatalog({ state, memberId, run }: { state: LoyaltyState; memberId: string; run: Run }) {
  const { toast } = useStore();
  const [asking, setAsking] = useState<Reward | null>(null);
  const [done, setDone] = useState<Redemption | null>(null);
  const points = balance(state, memberId);
  const list = state.config.rewards.filter((r) => r.active).sort((a, b) => a.cost - b.cost);

  const confirm = () => {
    if (!asking) return;
    const r = run((s) => redeemReward(s, memberId, asking.id));
    setAsking(null);
    if (r.ok) setDone(r.value);
    else toast({ message: r.error, tone: "warning" });
  };

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((r) => (
          <li key={r.id} className="card flex flex-col overflow-hidden rounded-2xl">
            <div className="relative">
              <SmartImage image={r.image} alt="" width={500} ratio={0.5} className="aspect-[2/1]" />
              <span className="absolute bottom-2 left-2 rounded-full bg-choco-dark px-3 py-1 text-xs font-bold text-gold">{num(r.cost)} puntos</span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="font-display text-xl font-semibold text-choco">{r.name}</p>
              <p className="mt-1 flex-1 text-sm text-mist">{r.description}</p>
              <button type="button" disabled={points < r.cost} onClick={() => setAsking(r)} className={`${btnPrimary} mt-3 w-full`}>
                {points < r.cost ? `Te faltan ${num(r.cost - points)} puntos` : "Canjear"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-mist">{state.config.redeemTerms} Recompensas de demostración.</p>

      {asking && (
        <Modal title="Confirmar canje" onClose={() => setAsking(null)}>
          <p>
            Vas a canjear <strong>{asking.name}</strong> por <strong>{num(asking.cost)} puntos</strong>.
          </p>
          <p className="mt-2 text-sm text-mist">
            Te van a quedar {num(points - asking.cost)} puntos. El código vale {state.config.rewardValidityDays} días.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" className={btnGhost} onClick={() => setAsking(null)}>
              Cancelar
            </button>
            <button type="button" className={btnPrimary} onClick={confirm}>
              Confirmar
            </button>
          </div>
        </Modal>
      )}

      {done && (
        <Modal title="¡Tu recompensa está lista!" onClose={() => setDone(null)}>
          <div className="text-center">
            <PartyPopper size={40} className="mx-auto text-gold" />
            <p className="mt-3 font-semibold">{done.rewardName}</p>
            <p className="mt-3 rounded-2xl border-2 border-dashed border-gold bg-cream py-4 font-display text-3xl font-semibold text-choco">{done.code}</p>
            <p className="mt-3 text-sm">Mostrá este código en el local para disfrutar tu beneficio.</p>
            <p className="mt-1 text-xs text-mist">Vence el {dateLabel(done.expiresAt)}</p>
          </div>
        </Modal>
      )}
    </>
  );
}

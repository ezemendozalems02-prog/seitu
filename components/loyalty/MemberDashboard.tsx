"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { LoyaltyCard } from "@/components/loyalty/LoyaltyCard";
import { MemberQRCode } from "@/components/loyalty/MemberQRCode";
import { PointsHistory } from "@/components/loyalty/PointsHistory";
import { RewardsCatalog } from "@/components/loyalty/RewardsCatalog";
import { btnGhost, dateLabel, Modal, num } from "@/components/loyalty/ui";
import type { Run } from "@/hooks/useLoyalty";
import { memberLevel, memberStats } from "@/lib/loyalty-engine";
import type { LoyaltyState, Member } from "@/types/loyalty";

const TABS = ["Canjear", "Mis códigos", "Historial"] as const;

export function MemberDashboard({ state, member, run, onExit }: { state: LoyaltyState; member: Member; run: Run; onExit: () => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Canjear");
  const [qr, setQr] = useState(false);
  const stats = memberStats(state, member.id);
  const { current, next, value } = memberLevel(state, member.id);
  const codes = state.redemptions.filter((r) => r.memberId === member.id).reverse();
  const now = new Date().toISOString();

  return (
    <div className="mx-auto max-w-2xl px-4 py-5">
      <LoyaltyCard state={state} member={member} onQr={() => setQr(true)} />

      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          ["Ganados este mes", num(stats.earnedThisMonth)],
          ["Utilizados", num(stats.used)],
          ["Compras", num(stats.purchases)],
        ].map(([label, v]) => (
          <div key={label} className="card flex flex-col-reverse rounded-2xl px-2 py-3">
            <dt className="text-[0.7rem] leading-tight text-mist">{label}</dt>
            <dd className="font-display text-2xl font-semibold text-choco">{v}</dd>
          </div>
        ))}
      </dl>

      {state.config.levelsEnabled && (
        <div className="card mt-3 rounded-2xl p-4 text-sm">
          <p className="font-bold text-choco">
            Nivel {current.name}: <span className="font-normal">{current.benefit}</span>
          </p>
          {next && (
            <p className="mt-1 text-mist">
              Para ser {next.name}: {state.config.levelBasis === "gasto" ? `$${num(next.min - value)} más en compras` : `${num(next.min - value)} puntos acumulados más`}.
            </p>
          )}
        </div>
      )}

      <nav className="mt-5 grid grid-cols-3 gap-1 rounded-full bg-choco/5 p-1" aria-label="Mi cuenta">
        {TABS.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} aria-current={tab === t} className={`h-11 rounded-full text-sm font-bold ${tab === t ? "bg-choco text-cream" : "text-choco"}`}>
            {t}
          </button>
        ))}
      </nav>

      <div className="mt-4">
        {tab === "Canjear" && (
          <>
            <h2 className="mb-3 font-display text-2xl font-semibold text-choco">CANJEÁ TUS PUNTOS</h2>
            <RewardsCatalog state={state} memberId={member.id} run={run} />
          </>
        )}
        {tab === "Mis códigos" &&
          (codes.length ? (
            <ul className="space-y-2">
              {codes.map((r) => (
                <li key={r.code} className="card flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                  <div>
                    <p className="font-display text-xl font-semibold text-choco">{r.code}</p>
                    <p className="text-sm">{r.rewardName}</p>
                    <p className="text-xs text-mist">{r.status === "pendiente" ? `Vence el ${dateLabel(r.expiresAt)}` : dateLabel(r.usedAt ?? r.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${r.status === "pendiente" && r.expiresAt >= now ? "bg-gold text-choco-dark" : "bg-choco/10 text-mist"}`}>
                    {r.status === "pendiente" && r.expiresAt < now ? "vencido" : r.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card rounded-2xl p-5 text-center text-mist">Todavía no canjeaste recompensas.</p>
          ))}
        {tab === "Historial" && <PointsHistory state={state} memberId={member.id} />}
      </div>

      <p className="mt-5 text-xs text-mist">
        {state.config.pesos > 0 && `${num(state.config.points)} punto cada $${num(state.config.pesos)}. `}
        {state.config.earnTerms}
      </p>
      <button type="button" onClick={onExit} className={`${btnGhost} mt-4 w-full`}>
        <LogOut size={17} /> Salir de mi cuenta
      </button>

      {qr && (
        <Modal title="Tu código de socio" onClose={() => setQr(false)}>
          <MemberQRCode member={member} />
        </Modal>
      )}
    </div>
  );
}

"use client";

import { Crown, QrCode } from "lucide-react";
import { useQr } from "@/components/loyalty/MemberQRCode";
import { dateLabel, num } from "@/components/loyalty/ui";
import { balance, fullName, memberCode, memberLevel } from "@/lib/loyalty-engine";
import type { LoyaltyState, Member } from "@/types/loyalty";

export function LoyaltyCard({ state, member, onQr }: { state: LoyaltyState; member: Member; onQr: () => void }) {
  const src = useQr(member);
  const points = balance(state, member.id);
  const { current } = memberLevel(state, member.id);
  const rewards = state.config.rewards.filter((r) => r.active).sort((a, b) => a.cost - b.cost);
  const next = rewards.find((r) => r.cost > points);
  const progress = next ? Math.min(100, Math.round((points / next.cost) * 100)) : 100;

  return (
    <div className="relative overflow-hidden rounded-[1.6rem] bg-[linear-gradient(135deg,#6a3020,#542416_45%,#35170f)] p-5 text-cream shadow-[0_28px_50px_-24px_rgba(53,23,15,0.9)] ring-1 ring-gold/60">
      <div aria-hidden="true" className="absolute -right-14 -top-16 h-52 w-52 rounded-full border border-gold/30" />
      <div aria-hidden="true" className="absolute -right-6 -top-24 h-52 w-52 rounded-full border border-gold/20" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl font-semibold text-gold">SEI TU CLUB</p>
          <p className="text-xs font-semibold text-beige">SOCIO {memberCode(member.number)}</p>
        </div>
        {state.config.levelsEnabled && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/70 px-3 py-1 text-xs font-bold text-gold">
            <Crown size={14} /> {current.name}
          </span>
        )}
      </div>
      <p className="relative mt-6 font-display text-2xl font-semibold uppercase leading-tight">{fullName(member)}</p>
      <div className="relative mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-[3.2rem] font-semibold leading-none">{num(points)}</p>
          <p className="text-xs font-bold text-gold">PUNTOS</p>
        </div>
        <button type="button" onClick={onQr} aria-label="Mostrar mi código QR" className="rounded-xl bg-white p-1">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="h-20 w-20" />
          ) : (
            <QrCode className="h-20 w-20 text-choco" />
          )}
        </button>
      </div>
      <div className="relative mt-5">
        <div className="h-2 overflow-hidden rounded-full bg-cream/15" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-gradient-to-r from-caramel to-gold transition-[width] duration-700" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs text-beige">
          {next ? `Te faltan ${num(next.cost - points)} puntos para: ${next.name}` : "¡Ya podés canjear cualquier recompensa!"}
        </p>
      </div>
      <p className="relative mt-3 text-[0.7rem] text-beige/80">Socio desde el {dateLabel(member.createdAt)}</p>
    </div>
  );
}

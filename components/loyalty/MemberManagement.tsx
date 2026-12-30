"use client";

import { ArrowLeft, QrCode, ReceiptText } from "lucide-react";
import { useState, type FormEvent } from "react";
import { MemberQRCode } from "@/components/loyalty/MemberQRCode";
import { PointsHistory } from "@/components/loyalty/PointsHistory";
import { RedemptionManagement } from "@/components/loyalty/RedemptionManagement";
import { btnGhost, btnPrimary, dateLabel, Field, Modal, num } from "@/components/loyalty/ui";
import type { Run } from "@/hooks/useLoyalty";
import { useStore } from "@/hooks/useStore";
import { formatPrice } from "@/lib/format";
import { adjustPoints, balance, fullName, maskDni, memberCode, memberLevel, reversePurchase, searchMembers } from "@/lib/loyalty-engine";
import type { LoyaltyState, Member } from "@/types/loyalty";

export function MemberManagement({
  state,
  run,
  selected,
  onSelect,
  onPurchase,
  onScan,
}: {
  state: LoyaltyState;
  run: Run;
  selected: string;
  onSelect: (id: string) => void;
  onPurchase: (id: string) => void;
  onScan: () => void;
}) {
  const [query, setQuery] = useState("");
  const member = state.members.find((m) => m.id === selected);
  if (member) return <MemberFile state={state} run={run} member={member} onBack={() => onSelect("")} onPurchase={() => onPurchase(member.id)} />;
  const results = searchMembers(state, query);

  return (
    <div>
      <div className="mb-3 flex gap-2">
        <input className="field" type="search" aria-label="Buscar socio" placeholder="DNI, nombre, apellido o N° de socio" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button type="button" onClick={onScan} aria-label="Escanear QR" className={`${btnGhost} !px-4`}>
          <QrCode size={18} />
        </button>
      </div>
      {!results.length && <p className="card rounded-2xl p-5 text-center text-mist">No hay socios con esa búsqueda.</p>}
      <ul className="space-y-2">
        {results.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => onSelect(m.id)} className="card flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left">
              <span className="min-w-0">
                <span className="block font-bold">{fullName(m)}</span>
                <span className="block text-xs text-mist">
                  {memberCode(m.number)} · DNI {maskDni(m.dni)} · alta {dateLabel(m.createdAt)}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-display text-xl font-semibold text-choco">{num(balance(state, m.id))}</span>
                <span className="block text-[0.7rem] text-mist">puntos</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MemberFile({ state, run, member, onBack, onPurchase }: { state: LoyaltyState; run: Run; member: Member; onBack: () => void; onPurchase: () => void }) {
  const { toast } = useStore();
  const [modal, setModal] = useState<"qr" | "adjust" | null>(null);
  const [points, setPoints] = useState("");
  const [reason, setReason] = useState("");
  const purchases = state.purchases.filter((p) => p.memberId === member.id).reverse();
  const { current } = memberLevel(state, member.id);

  const adjust = (e: FormEvent) => {
    e.preventDefault();
    const r = run((s) => adjustPoints(s, member.id, Number(points), reason));
    toast(r.ok ? { message: "Ajuste registrado", tone: "success" } : { message: r.error, tone: "warning" });
    if (r.ok) {
      setModal(null);
      setPoints("");
      setReason("");
    }
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold">
        <ArrowLeft size={17} /> Volver a socios
      </button>

      <div className="card rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-semibold text-choco">{fullName(member)}</p>
            <p className="text-sm text-mist">
              Socio {memberCode(member.number)}
              {state.config.levelsEnabled && ` · Nivel ${current.name}`}
            </p>
          </div>
          <p className="text-right font-display text-3xl font-semibold text-choco">
            {num(balance(state, member.id))}
            <span className="block text-xs font-normal text-mist">puntos</span>
          </p>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          {[
            ["DNI", maskDni(member.dni)],
            ["WhatsApp", member.whatsapp],
            ["Nacimiento", member.birthDate ? dateLabel(member.birthDate) : "Sin dato"],
            ["Alta", dateLabel(member.createdAt)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-mist">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={onPurchase} className={btnPrimary}>
            <ReceiptText size={17} /> Registrar compra
          </button>
          <button type="button" onClick={() => setModal("adjust")} className={btnGhost}>
            Ajustar puntos
          </button>
          <button type="button" onClick={() => setModal("qr")} className={btnGhost}>
            Ver QR
          </button>
        </div>
      </div>

      <section>
        <h3 className="mb-2 font-display text-xl font-semibold text-choco">Compras</h3>
        {!purchases.length && <p className="card rounded-2xl p-4 text-center text-mist">Sin compras.</p>}
        <ul className="space-y-2">
          {purchases.map((p) => (
            <li key={p.id} className="card flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <div>
                <p className="font-semibold">
                  {p.receipt} · {formatPrice(p.products - p.discount)}
                </p>
                <p className="text-xs text-mist">
                  {dateLabel(p.date)} · {num(p.points)} puntos{p.cancelled && " · CANCELADA"}
                </p>
              </div>
              {!p.cancelled && (
                <button
                  type="button"
                  className="h-10 shrink-0 rounded-full px-3 text-sm font-semibold text-[#a3261b]"
                  onClick={() => {
                    if (!window.confirm(`¿Cancelar la compra ${p.receipt} y revertir sus puntos?`)) return;
                    const r = run((s) => reversePurchase(s, p.id));
                    toast(r.ok ? { message: "Compra cancelada y puntos revertidos", tone: "success" } : { message: r.error, tone: "warning" });
                  }}
                >
                  Cancelar
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 font-display text-xl font-semibold text-choco">Recompensas</h3>
        <RedemptionManagement state={state} run={run} memberId={member.id} />
      </section>

      <section>
        <h3 className="mb-2 font-display text-xl font-semibold text-choco">Historial de puntos</h3>
        <PointsHistory state={state} memberId={member.id} />
      </section>

      {modal === "qr" && (
        <Modal title="QR del socio" onClose={() => setModal(null)}>
          <MemberQRCode member={member} />
        </Modal>
      )}
      {modal === "adjust" && (
        <Modal title="Ajuste administrativo" onClose={() => setModal(null)}>
          <form onSubmit={adjust} className="space-y-3">
            <Field label="Puntos (negativo para restar)">
              <input className="field" name="points" value={points} onChange={(e) => setPoints(e.target.value.replace(/[^\d-]/g, ""))} required />
            </Field>
            <Field label="Motivo">
              <input className="field" name="reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
            </Field>
            <button type="submit" className={`${btnPrimary} w-full`}>
              Guardar ajuste
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

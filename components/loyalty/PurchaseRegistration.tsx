"use client";

import { CheckCircle2, QrCode } from "lucide-react";
import { useState, type FormEvent } from "react";
import { MemberRegistration } from "@/components/loyalty/MemberRegistration";
import { btnGhost, btnPrimary, Field, num } from "@/components/loyalty/ui";
import type { Run } from "@/hooks/useLoyalty";
import { useStore } from "@/hooks/useStore";
import { formatPrice } from "@/lib/format";
import { balance, checkPurchase, fullName, LoyaltyError, maskDni, memberCode, registerPurchase, searchMembers } from "@/lib/loyalty-engine";
import type { LoyaltyState, Member, NewPurchase } from "@/types/loyalty";

const today = () => new Date().toLocaleDateString("sv-SE");
const emptyForm = () => ({ receipt: "", products: "", discount: "", delivery: "", date: today(), notes: "" });
const money = (v: string) => v.replace(/\D/g, "").slice(0, 8);

export function PurchaseRegistration({ state, run, initialId = "", onScan }: { state: LoyaltyState; run: Run; initialId?: string; onScan: () => void }) {
  const { toast } = useStore();
  const [query, setQuery] = useState("");
  const [memberId, setMemberId] = useState(initialId);
  const [missing, setMissing] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [review, setReview] = useState<{ input: NewPurchase; points: number; before: number } | null>(null);
  const [paid, setPaid] = useState(false);
  const [done, setDone] = useState<{ points: number; total: number } | null>(null);

  const member: Member | undefined = state.members.find((m) => m.id === memberId);

  const restart = () => {
    setQuery("");
    setMemberId("");
    setMissing("");
    setForm(emptyForm());
    setReview(null);
    setDone(null);
    setPaid(false);
    setError("");
  };

  const find = (e: FormEvent) => {
    e.preventDefault();
    const found = searchMembers(state, query);
    const q = query.trim();
    if (q && found.length === 1) {
      setMemberId(found[0].id);
      setMissing("");
    } else setMissing(q);
  };

  const toReview = (e: FormEvent) => {
    e.preventDefault();
    if (!member) return;
    const input: NewPurchase = {
      memberId: member.id,
      receipt: form.receipt,
      products: Number(form.products),
      discount: Number(form.discount),
      delivery: Number(form.delivery),
      date: form.date,
      notes: form.notes,
      paid: false,
    };
    try {
      setReview({ input, points: checkPurchase(state, input), before: balance(state, member.id) });
      setError("");
    } catch (err) {
      if (!(err instanceof LoyaltyError)) throw err;
      setError(err.message);
    }
  };

  const confirm = () => {
    if (!review) return;
    const r = run((s) => registerPurchase(s, { ...review.input, paid }));
    if (!r.ok) return setError(r.error);
    setDone({ points: r.value.points, total: review.before + r.value.points });
    setReview(null);
    toast({ message: `Compra registrada: +${num(r.value.points)} puntos`, tone: "success" });
  };

  const field = (key: keyof ReturnType<typeof emptyForm>, props: React.InputHTMLAttributes<HTMLInputElement> = {}, numeric = false) => (
    <input className="field" name={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: numeric ? money(e.target.value) : e.target.value })} inputMode={numeric ? "numeric" : undefined} {...props} />
  );

  return (
    <div className="mx-auto max-w-lg">
      <h2 className="mb-3 font-display text-2xl font-semibold text-choco">REGISTRAR COMPRA</h2>

      {done ? (
        <div className="card rounded-2xl p-6 text-center">
          <CheckCircle2 size={48} className="mx-auto text-[#2f6b35]" />
          <p className="mt-3 font-display text-2xl font-semibold text-choco">¡Puntos acreditados!</p>
          <p className="mt-2">
            +{num(done.points)} puntos para {member && fullName(member)}. Nuevo saldo: <strong>{num(done.total)}</strong>.
          </p>
          <button type="button" onClick={restart} className={`${btnPrimary} mt-5`}>
            Registrar otra compra
          </button>
        </div>
      ) : !member ? (
        <div className="space-y-3">
          <form onSubmit={find} className="card space-y-3 rounded-2xl p-4">
            <Field label="Paso 1 · DNI del cliente (o número de socio, o ID del QR)">
              <input className="field" name="query" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} required />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onScan} className={btnGhost}>
                <QrCode size={17} /> Escanear QR
              </button>
              <button type="submit" className={btnPrimary}>
                Buscar
              </button>
            </div>
          </form>
          {missing && (
            <div className="card rounded-2xl p-4">
              <p className="mb-3 text-sm font-semibold">No encontramos la cuenta. Registrá al nuevo socio:</p>
              <MemberRegistration
                key={missing}
                state={state}
                run={run}
                dni={/^[\d.]+$/.test(missing) ? missing : ""}
                onDone={(m) => {
                  setMemberId(m.id);
                  setMissing("");
                  toast({ message: "Socio registrado", tone: "success" });
                }}
              />
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-choco p-4 text-cream">
            <div>
              <p className="font-bold">{fullName(member)}</p>
              <p className="text-sm text-beige">
                Socio {memberCode(member.number)} · {num(balance(state, member.id))} puntos
              </p>
            </div>
            <button type="button" onClick={restart} className="h-10 shrink-0 rounded-full bg-cream/15 px-4 text-sm font-semibold">
              Cambiar
            </button>
          </div>

          {!review ? (
            <form onSubmit={toReview} noValidate className="card space-y-3 rounded-2xl p-4">
              <Field label="Número de pedido o comprobante">{field("receipt", { autoComplete: "off" })}</Field>
              <Field label="Importe de productos ($)">{field("products", {}, true)}</Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Descuento ($)">{field("discount", {}, true)}</Field>
                <Field label="Delivery ($)">{field("delivery", {}, true)}</Field>
              </div>
              <Field label="Fecha">{field("date", { type: "date", max: today() })}</Field>
              <Field label="Observaciones (opcional)">{field("notes")}</Field>
              <p className="rounded-xl bg-cream px-4 py-3 text-sm font-semibold">
                Puntos a obtener: {num(Number(form.products) > 0 && Number(form.discount) <= Number(form.products) ? Math.floor((Math.max(0, Number(form.products) - Number(form.discount)) >= state.config.minPurchase ? (Number(form.products) - Number(form.discount)) * state.config.points : 0) / state.config.pesos) : 0)}
              </p>
              {error && (
                <p role="alert" className="text-sm text-[#a3261b]">
                  {error}
                </p>
              )}
              <button type="submit" className={`${btnPrimary} w-full`}>
                Revisar compra
              </button>
            </form>
          ) : (
            <div className="card rounded-2xl p-4">
              <dl className="divide-y divide-choco/10 text-sm">
                {[
                  ["Cliente", fullName(member)],
                  ["DNI", maskDni(member.dni)],
                  ["Comprobante", review.input.receipt],
                  ["Compra", formatPrice(review.input.products - review.input.discount)],
                  ["Delivery (no suma)", formatPrice(review.input.delivery)],
                  ["Puntos anteriores", num(review.before)],
                  ["Puntos a acreditar", `+${num(review.points)}`],
                  ["Nuevo saldo", num(review.before + review.points)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2">
                    <dt className="text-mist">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <label className="mt-3 flex items-center gap-3 text-sm font-semibold">
                <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="h-5 w-5 accent-[#542416]" />
                La compra fue efectivamente pagada
              </label>
              {error && (
                <p role="alert" className="mt-2 text-sm text-[#a3261b]">
                  {error}
                </p>
              )}
              <button type="button" disabled={!paid} onClick={confirm} className={`${btnPrimary} mt-4 h-auto min-h-12 w-full py-3`}>
                CONFIRMAR COMPRA Y ACREDITAR PUNTOS
              </button>
              <button type="button" onClick={() => setReview(null)} className={`${btnGhost} mt-2 w-full`}>
                Corregir datos
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

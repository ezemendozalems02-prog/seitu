"use client";

import { ArrowLeft, Crown, Gift, IceCreamCone, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MemberDashboard } from "@/components/loyalty/MemberDashboard";
import { MemberLogin } from "@/components/loyalty/MemberLogin";
import { MemberRegistration } from "@/components/loyalty/MemberRegistration";
import { Loading, manrope, Modal, num } from "@/components/loyalty/ui";
import { Logo } from "@/components/Logo";
import { Toaster } from "@/components/Toaster";
import { useLoyalty } from "@/hooks/useLoyalty";
import { useStore } from "@/hooks/useStore";

const SESSION = "sei-tu-virreyes:club-member";

export function LoyaltyLanding() {
  const { state, run, reset } = useLoyalty();
  const { toast } = useStore();
  const [memberId, setMemberId] = useState("");
  const [registering, setRegistering] = useState<string | null>(null);

  useEffect(() => {
    try {
      setMemberId(window.sessionStorage.getItem(SESSION) ?? "");
    } catch {
      /* ignorar */
    }
  }, []);

  const enter = (id: string) => {
    try {
      window.sessionStorage.setItem(SESSION, id);
    } catch {
      /* ignorar */
    }
    setMemberId(id);
    window.scrollTo({ top: 0 });
  };

  const member = state?.members.find((m) => m.id === memberId);

  return (
    <main className={`${manrope.className} min-h-[100svh] bg-warm text-choco-dark`}>
      <header className="bg-choco-dark text-cream">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="inline-flex h-11 items-center gap-1.5 text-sm font-semibold text-beige">
            <ArrowLeft size={18} /> La heladería
          </Link>
          <Logo height={52} tone="light" />
        </div>
      </header>

      {!state ? (
        <Loading />
      ) : member ? (
        <MemberDashboard state={state} member={member} run={run} onExit={() => enter("")} />
      ) : (
        <>
          <section className="bg-choco-dark px-4 pb-10 pt-6 text-center text-cream">
            <div className="mx-auto max-w-md">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold text-gold">
                <Crown size={30} strokeWidth={1.6} />
              </span>
              <p className="mt-4 font-display text-4xl font-semibold text-gold">SEI TU CLUB</p>
              <p className="mt-1 text-xs font-bold text-beige">EL CLUB DE LOS QUE SIEMPRE VUELVEN</p>
              <h1 className="mt-6 text-balance font-display text-[1.7rem] font-semibold leading-tight">TU PRÓXIMA RECOMPENSA ESTÁ MÁS CERCA.</h1>
              <p className="mt-2 text-beige">Identificate para consultar tus puntos y beneficios.</p>
              <div className="mt-6">
                <MemberLogin state={state} onFound={(m) => enter(m.id)} onRegister={setRegistering} />
              </div>
              <button type="button" onClick={() => setRegistering("")} className="mt-4 h-11 text-sm font-bold text-cream underline underline-offset-4">
                Soy nuevo: quiero sumarme
              </button>
              <p className="mt-2 text-[0.72rem] text-beige/80">Demo sin autenticación real. Para probar, DNI de prueba: 11111111, 22222222, 33333333 o 44444444.</p>
            </div>
          </section>

          <ul className="mx-auto grid max-w-2xl gap-3 px-4 py-6 sm:grid-cols-3">
            {[
              { icon: IceCreamCone, title: "Comprá", text: "Cada compra pagada suma a tu cuenta." },
              { icon: Star, title: "Sumá", text: `${num(state.config.points)} punto cada $${num(state.config.pesos)}.` },
              { icon: Gift, title: "Disfrutá", text: "Canjeá descuentos y productos." },
            ].map((x) => (
              <li key={x.title} className="card flex items-center gap-3 rounded-2xl p-4 sm:flex-col sm:text-center">
                <x.icon size={24} className="shrink-0 text-caramel" />
                <span>
                  <span className="block font-display text-lg font-semibold text-choco">{x.title}</span>
                  <span className="block text-sm text-mist">{x.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="pb-8 text-center">
            <Link href="/admin/sei-tu-club" className="text-xs text-mist underline underline-offset-4">
              Acceso del personal
            </Link>
            {" · "}
            <button
              type="button"
              onClick={() => {
                if (window.confirm("¿Reiniciar los datos de demostración del club?")) {
                  reset();
                  toast({ message: "Demo reiniciada", tone: "success" });
                }
              }}
              className="text-xs text-mist underline underline-offset-4"
            >
              Reiniciar demo
            </button>
          </p>
        </>
      )}

      {registering !== null && state && (
        <Modal title="Sumate al club" onClose={() => setRegistering(null)}>
          <MemberRegistration
            state={state}
            run={run}
            dni={registering}
            onDone={(m) => {
              setRegistering(null);
              enter(m.id);
              toast({ message: "¡Bienvenido a Sei Tu Club! Desde ahora, cada compra te acerca a nuevas recompensas.", tone: "success" });
            }}
          />
        </Modal>
      )}
      <Toaster />
    </main>
  );
}

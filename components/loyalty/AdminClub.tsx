"use client";

import { ArrowLeft, LogOut, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminDashboard } from "@/components/loyalty/AdminDashboard";
import { LoyaltySettings } from "@/components/loyalty/LoyaltySettings";
import { MemberManagement } from "@/components/loyalty/MemberManagement";
import { PurchaseRegistration } from "@/components/loyalty/PurchaseRegistration";
import { QrScanner } from "@/components/loyalty/QrScanner";
import { RedemptionManagement } from "@/components/loyalty/RedemptionManagement";
import { Loading, manrope } from "@/components/loyalty/ui";
import { Logo } from "@/components/Logo";
import { Toaster } from "@/components/Toaster";
import { useLoyalty } from "@/hooks/useLoyalty";
import { useStore } from "@/hooks/useStore";
import { searchMembers } from "@/lib/loyalty-engine";

const TABS = ["Resumen", "Registrar compra", "Socios", "Canjes", "Reglas"] as const;
type Tab = (typeof TABS)[number];

export function AdminClub() {
  return (
    <div className={manrope.className}>
      <AdminGate title="Sei Tu Club · Personal">{(logout) => <Panel onLogout={logout} />}</AdminGate>
      <Toaster />
    </div>
  );
}

function Panel({ onLogout }: { onLogout: () => void }) {
  const { state, run, reset } = useLoyalty();
  const { toast } = useStore();
  const [tab, setTab] = useState<Tab>("Resumen");
  const [selected, setSelected] = useState("");
  const [purchaseFor, setPurchaseFor] = useState("");
  const [scanning, setScanning] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [scanned, setScanned] = useState("");

  const go = (t: Tab) => {
    setTab(t);
    setSelected("");
    setPurchaseFor("");
    setNonce((n) => n + 1);
  };
  const read = useCallback((text: string) => {
    setScanning(false);
    setScanned(text);
  }, []);

  // El QR abre la ficha, tanto desde la cámara del panel como desde la cámara del teléfono.
  useEffect(() => {
    if (window.location.hash.startsWith("#socio=")) {
      setScanned(window.location.hash.slice(1));
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);
  useEffect(() => {
    if (!scanned || !state) return;
    const found = scanned.includes("socio=") ? searchMembers(state, scanned) : [];
    if (found.length === 1) {
      setTab("Socios");
      setSelected(found[0].id);
    } else toast({ message: "Ese QR no corresponde a un socio guardado en este navegador.", tone: "warning" });
    setScanned("");
  }, [scanned, state, toast]);

  return (
    <main className="min-h-[100svh] bg-warm pb-16 text-choco-dark">
      <header className="bg-choco-dark text-cream">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Logo height={52} tone="light" />
          <p className="flex-1 font-display text-xl font-semibold text-gold">Sei Tu Club</p>
          <button type="button" onClick={onLogout} className="inline-flex h-11 items-center gap-2 rounded-full bg-cream/15 px-4 text-sm font-semibold">
            <LogOut size={17} /> Salir
          </button>
        </div>
      </header>
      <p className="bg-beige px-4 py-2.5 text-center text-sm">Demo: acceso simulado y datos sin protección en este navegador. No usar con clientes ni puntos reales.</p>

      <div className="mx-auto max-w-4xl px-4">
        <nav className="no-scrollbar flex gap-2 overflow-x-auto py-4" aria-label="Secciones del club">
          {TABS.map((t) => (
            <button key={t} type="button" onClick={() => go(t)} aria-current={tab === t} className={`h-11 shrink-0 rounded-full px-5 text-sm font-semibold ${tab === t ? "bg-choco text-cream" : "card text-choco"}`}>
              {t}
            </button>
          ))}
        </nav>

        {!state ? (
          <Loading />
        ) : (
          <div key={nonce}>
            {tab === "Resumen" && <AdminDashboard state={state} />}
            {tab === "Registrar compra" && <PurchaseRegistration state={state} run={run} initialId={purchaseFor} onScan={() => setScanning(true)} />}
            {tab === "Socios" && (
              <MemberManagement
                state={state}
                run={run}
                selected={selected}
                onSelect={setSelected}
                onScan={() => setScanning(true)}
                onPurchase={(id) => {
                  go("Registrar compra");
                  setPurchaseFor(id);
                }}
              />
            )}
            {tab === "Canjes" && <RedemptionManagement state={state} run={run} />}
            {tab === "Reglas" && <LoyaltySettings state={state} run={run} />}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold text-choco">
          <Link href="/admin" className="inline-flex h-11 items-center gap-1.5">
            <ArrowLeft size={16} /> Panel de la carta
          </Link>
          <Link href="/club" className="inline-flex h-11 items-center">
            Ver el club
          </Link>
          <button
            type="button"
            className="inline-flex h-11 items-center gap-1.5"
            onClick={() => {
              if (!window.confirm("¿Borrar todo y volver a los datos de demostración?")) return;
              reset();
              go("Resumen");
              toast({ message: "Demo reiniciada", tone: "success" });
            }}
          >
            <RotateCcw size={16} /> Reiniciar demo
          </button>
        </div>
      </div>
      {scanning && <QrScanner onRead={read} onClose={() => setScanning(false)} />}
    </main>
  );
}

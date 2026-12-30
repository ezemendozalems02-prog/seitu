"use client";

import { Crown, ExternalLink, LogOut, Plus, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AdminGate } from "@/components/admin/AdminGate";
import { Logo } from "@/components/Logo";
import { brand } from "@/data/brand";
import { categories } from "@/data/flavors";
import { defaultCatalog, loadCatalog, saveCatalog, type Catalog } from "@/lib/catalog";
import { normalize } from "@/lib/format";
import type { FlavorCategory } from "@/lib/types";

const TABS = ["Variantes", "Sabores", "Promos", "Local"] as const;
type Tab = (typeof TABS)[number];
type ListKey = "flavors" | "presentations" | "promotions";

export function AdminPanel() {
  return <AdminGate title="Panel de la carta">{(logout) => <Dashboard onLogout={logout} />}</AdminGate>;
}

const digits = (v: string) => Number(v.replace(/\D/g, "").slice(0, 8));
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [data, setData] = useState<Catalog | null>(null);
  const [tab, setTab] = useState<Tab>("Variantes");
  const [query, setQuery] = useState("");

  useEffect(() => setData(loadCatalog() ?? defaultCatalog()), []);
  if (!data) return <main className="min-h-[100svh] bg-warm" />;

  const commit = (next: Catalog) => {
    setData(next);
    saveCatalog(next);
  };
  const patch = <K extends ListKey>(key: K, id: string, change: Partial<Catalog[K][number]>) =>
    commit({ ...data, [key]: data[key].map((x) => (x.id === id ? { ...x, ...change } : x)) });
  const remove = (key: ListKey, id: string, name: string) => {
    if (window.confirm(`¿Eliminar "${name || "sin nombre"}"?`)) commit({ ...data, [key]: data[key].filter((x) => x.id !== id) });
  };

  const addVariant = () =>
    commit({
      ...data,
      presentations: [
        { id: newId("var"), name: "Nueva variante", description: "Elegí tus gustos.", price: 1000, maxFlavors: 2, image: data.presentations[0]?.image ?? "1649348361043-0b6ed964508c" },
        ...data.presentations,
      ],
    });
  const addFlavor = () =>
    commit({
      ...data,
      flavors: [{ id: newId("sab"), name: "Nuevo sabor", description: "", category: "cremas", image: "1560008581-09826d1de69e" }, ...data.flavors],
    });
  const addPromo = () =>
    commit({
      ...data,
      promotions: [
        { id: newId("promo"), title: "Nueva promo", description: "Describí la promo.", includes: ["1 kg de helado"], price: 1000, maxFlavors: 4, image: "1567206563064-6f60f40a2b57" },
        ...data.promotions,
      ],
    });

  return (
    <main className="min-h-[100svh] bg-warm pb-16">
      <header className="bg-choco text-cream">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Logo height={52} tone="light" />
          <p className="flex-1 font-display text-xl font-semibold">Panel</p>
          <button type="button" onClick={onLogout} className="inline-flex h-11 items-center gap-2 rounded-full bg-cream/15 px-4 text-sm font-semibold">
            <LogOut size={17} /> Salir
          </button>
        </div>
      </header>

      <p className="bg-beige px-4 py-2.5 text-center text-sm text-choco-dark">
        Demo: los cambios se guardan solos y se ven en la web únicamente en este navegador.
      </p>

      <div className="mx-auto max-w-4xl px-4 text-choco-dark">
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/admin/sei-tu-club" className="inline-flex h-11 items-center gap-2 rounded-full bg-choco-dark px-5 text-sm font-semibold text-cream">
            <Crown size={17} className="text-gold" /> Sei Tu Club
          </Link>
          <a href="/" target="_blank" className="card inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold">
            <ExternalLink size={16} /> Ver la web
          </a>
        </div>

        <nav className="no-scrollbar flex gap-2 overflow-x-auto py-4" aria-label="Secciones del panel">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-current={tab === t}
              className={`h-11 shrink-0 rounded-full px-5 text-sm font-semibold ${tab === t ? "bg-choco text-cream" : "card text-choco"}`}
            >
              {t}
            </button>
          ))}
        </nav>

        {tab === "Variantes" && (
          <>
            <AddButton onClick={addVariant}>Agregar variante</AddButton>
            <ul className="space-y-3">
              {data.presentations.map((p) => (
                <li key={p.id} className="card grid grid-cols-2 gap-3 rounded-2xl p-4 sm:grid-cols-4">
                  <Field label="Nombre" wide>
                    <input className="field" value={p.name} onChange={(e) => patch("presentations", p.id, { name: e.target.value })} />
                  </Field>
                  <Field label="Precio ($)">
                    <input className="field" inputMode="numeric" value={p.price || ""} onChange={(e) => patch("presentations", p.id, { price: digits(e.target.value) })} />
                  </Field>
                  <Field label="Máx. de gustos">
                    <input className="field" inputMode="numeric" value={p.maxFlavors || ""} onChange={(e) => patch("presentations", p.id, { maxFlavors: Math.min(12, digits(e.target.value)) })} />
                  </Field>
                  <Field label="Descripción" full>
                    <input className="field" value={p.description} onChange={(e) => patch("presentations", p.id, { description: e.target.value })} />
                  </Field>
                  <RowActions
                    on={!p.hidden}
                    texts={["Visible", "Oculta"]}
                    name={p.name}
                    onToggle={() => patch("presentations", p.id, { hidden: !p.hidden })}
                    onDelete={data.presentations.length > 1 ? () => remove("presentations", p.id, p.name) : undefined}
                  />
                </li>
              ))}
            </ul>
          </>
        )}

        {tab === "Sabores" && (
          <>
            <AddButton onClick={addFlavor}>Agregar sabor</AddButton>
            <input className="field mb-3" type="search" placeholder="Buscar sabor" aria-label="Buscar sabor" value={query} onChange={(e) => setQuery(e.target.value)} />
            <ul className="space-y-2">
              {data.flavors
                .filter((f) => normalize(f.name).includes(normalize(query)))
                .map((f) => (
                  <li key={f.id} className="card grid grid-cols-2 gap-3 rounded-2xl p-3 sm:grid-cols-4">
                    <Field label="Sabor" wide>
                      <input className="field" value={f.name} onChange={(e) => patch("flavors", f.id, { name: e.target.value })} />
                    </Field>
                    <Field label="Categoría" wide>
                      <select className="field" value={f.category} onChange={(e) => patch("flavors", f.id, { category: e.target.value as FlavorCategory })}>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.short}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <RowActions on={!f.soldOut} texts={["Disponible", "Agotado"]} name={f.name} onToggle={() => patch("flavors", f.id, { soldOut: !f.soldOut })} onDelete={() => remove("flavors", f.id, f.name)} />
                  </li>
                ))}
            </ul>
          </>
        )}

        {tab === "Promos" && (
          <>
            <AddButton onClick={addPromo}>Agregar promo</AddButton>
            <ul className="space-y-3">
              {data.promotions.map((p) => (
                <li key={p.id} className="card grid grid-cols-2 gap-3 rounded-2xl p-4 sm:grid-cols-4">
                  <Field label="Título" wide>
                    <input className="field" value={p.title} onChange={(e) => patch("promotions", p.id, { title: e.target.value })} />
                  </Field>
                  <Field label="Precio ($)">
                    <input className="field" inputMode="numeric" value={p.price || ""} onChange={(e) => patch("promotions", p.id, { price: digits(e.target.value) })} />
                  </Field>
                  <Field label="Máx. de gustos">
                    <input className="field" inputMode="numeric" value={p.maxFlavors || ""} onChange={(e) => patch("promotions", p.id, { maxFlavors: Math.min(12, digits(e.target.value)) })} />
                  </Field>
                  <Field label="Qué incluye (una cosa por línea)" full>
                    <textarea className="field" rows={3} value={p.includes.join("\n")} onChange={(e) => patch("promotions", p.id, { includes: e.target.value.split("\n") })} />
                  </Field>
                  <RowActions on={!p.hidden} texts={["Activa", "Pausada"]} name={p.title} onToggle={() => patch("promotions", p.id, { hidden: !p.hidden })} onDelete={() => remove("promotions", p.id, p.title)} />
                </li>
              ))}
            </ul>
          </>
        )}

        {tab === "Local" && (
          <div className="card space-y-4 rounded-2xl p-5">
            <p>
              <span className="block font-semibold">{brand.fullName}</span>
              <span className="text-mist">{brand.address}</span>
            </p>
            <Field label="Horarios (una línea por día, ej. Lunes a jueves: 12 a 23 hs)">
              <textarea className="field" rows={4} value={data.hours} onChange={(e) => commit({ ...data, hours: e.target.value })} />
            </Field>
            <Field label="Costo de envío ($). Vacío = a confirmar">
              <input className="field" inputMode="numeric" value={data.fee} onChange={(e) => commit({ ...data, fee: e.target.value.replace(/\D/g, "") })} />
            </Field>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            if (!window.confirm("¿Volver a la carta original y borrar los cambios de prueba?")) return;
            saveCatalog(null);
            setData(defaultCatalog());
          }}
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-choco underline-offset-4 hover:underline"
        >
          <RotateCcw size={16} /> Restablecer carta original
        </button>
      </div>
    </main>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="mb-3 inline-flex h-12 items-center gap-2 rounded-full bg-choco px-6 font-semibold text-cream">
      <Plus size={18} /> {children}
    </button>
  );
}

function Field({ label, wide, full, children }: { label: string; wide?: boolean; full?: boolean; children: ReactNode }) {
  return (
    <label className={`block text-xs font-semibold text-mist ${full ? "col-span-2 sm:col-span-4" : wide ? "col-span-2 sm:col-span-2" : ""}`}>
      {label}
      <span className="mt-1 block text-choco-dark">{children}</span>
    </label>
  );
}

function RowActions({ on, texts, name, onToggle, onDelete }: { on: boolean; texts: [string, string]; name: string; onToggle: () => void; onDelete?: () => void }) {
  return (
    <div className="col-span-2 flex items-center justify-between sm:col-span-4">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={name}
        onClick={onToggle}
        className={`h-10 w-28 rounded-full text-sm font-semibold ${on ? "bg-choco text-cream" : "bg-beige/60 text-choco-dark"}`}
      >
        {texts[on ? 0 : 1]}
      </button>
      {onDelete && (
        <button type="button" onClick={onDelete} aria-label={`Eliminar ${name}`} className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-[#a3261b]">
          <Trash2 size={16} /> Eliminar
        </button>
      )}
    </div>
  );
}

"use client";

import { LogOut, RotateCcw } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { DEMO_ADMIN, SAMPLE_ORDERS } from "@/data/admin";
import { brand } from "@/data/brand";
import { delivery } from "@/data/config";
import { categories, flavors } from "@/data/flavors";
import { presentations } from "@/data/products";
import { promotions } from "@/data/promotions";
import { formatPrice, normalize } from "@/lib/format";

const DATA_KEY = "sei-tu-virreyes:admin-demo:v1";
const SESSION_KEY = "sei-tu-virreyes:admin-session";

const STATUSES = ["Nuevo", "En preparación", "Entregado"];
const TABS = ["Resumen", "Pedidos", "Sabores", "Precios", "Promos", "Local"] as const;
type Tab = (typeof TABS)[number];

interface Demo {
  soldOut: string[];
  added: { id: string; name: string; category: string }[];
  prices: Record<string, number>;
  promosOff: string[];
  orders: Record<string, string>;
  hours: string;
  fee: string;
}

const initial = (): Demo => ({
  soldOut: [],
  added: [],
  prices: Object.fromEntries([...presentations, ...promotions].map((p) => [p.id, p.price])),
  promosOff: [],
  orders: {},
  hours: "",
  fee: delivery.fee === null ? "" : String(delivery.fee),
});

export function AdminPanel() {
  const [ready, setReady] = useState(false);
  const [logged, setLogged] = useState(false);
  const [data, setData] = useState<Demo>(initial);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DATA_KEY);
      if (saved) setData({ ...initial(), ...JSON.parse(saved) });
      setLogged(window.sessionStorage.getItem(SESSION_KEY) === "1");
    } catch {
      /* sin almacenamiento: se usa lo de fábrica */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch {
      /* ignorar */
    }
  }, [data, ready]);

  const session = (on: boolean) => {
    try {
      if (on) window.sessionStorage.setItem(SESSION_KEY, "1");
      else window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignorar */
    }
    setLogged(on);
  };

  if (!ready) return <main className="min-h-[100svh] bg-warm" />;
  if (!logged) return <Login onOk={() => session(true)} />;
  return <Dashboard data={data} setData={setData} onLogout={() => session(false)} />;
}

function Login({ onOk }: { onOk: () => void }) {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (user.trim().toLowerCase() === DEMO_ADMIN.user && password === DEMO_ADMIN.password) onOk();
    else setError(true);
  };

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-choco-dark px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[1.75rem] bg-warm p-7">
        <Logo height={110} className="mx-auto block" />
        <h1 className="mt-5 text-center font-display text-2xl font-semibold text-choco">Panel de ejemplo</h1>
        <label className="mt-6 block text-sm font-semibold text-choco">
          Usuario
          <input className="field mt-1.5" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" autoCapitalize="none" required />
        </label>
        <label className="mt-4 block text-sm font-semibold text-choco">
          Contraseña
          <input className="field mt-1.5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-sm text-[#a3261b]">
            Usuario o contraseña incorrectos.
          </p>
        )}
        <button type="submit" className="mt-6 h-12 w-full rounded-full bg-choco font-semibold text-cream hover:bg-choco-dark">
          Ingresar
        </button>
      </form>
    </main>
  );
}

function Dashboard({ data, setData, onLogout }: { data: Demo; setData: (fn: (d: Demo) => Demo) => void; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("Resumen");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(categories[0].id);

  const all = [...flavors.map(({ id, name, category }) => ({ id, name, category: category as string })), ...data.added];
  const toggle = (key: "soldOut" | "promosOff", id: string) =>
    setData((d) => ({ ...d, [key]: d[key].includes(id) ? d[key].filter((x) => x !== id) : [...d[key], id] }));

  const addFlavor = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setData((d) => ({ ...d, added: [...d.added, { id: `nuevo-${Date.now()}`, name: name.trim(), category }] }));
    setName("");
  };

  const priceRow = (id: string, label: string) => (
    <label key={id} className="card flex items-center justify-between gap-3 rounded-2xl p-4">
      <span className="font-semibold">{label}</span>
      <span className="flex items-center gap-1.5">
        $
        <input
          className="field !w-28 text-right"
          inputMode="numeric"
          value={data.prices[id] ?? 0}
          onChange={(e) => setData((d) => ({ ...d, prices: { ...d.prices, [id]: Number(e.target.value.replace(/\D/g, "")) } }))}
        />
      </span>
    </label>
  );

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
        Versión de ejemplo: los cambios se guardan solo en este navegador y no modifican la web publicada.
      </p>

      <nav className="no-scrollbar mx-auto flex max-w-4xl gap-2 overflow-x-auto px-4 py-4" aria-label="Secciones del panel">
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

      <div className="mx-auto max-w-4xl px-4 text-choco-dark">
        {tab === "Resumen" && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Sabores disponibles" value={all.filter((f) => !data.soldOut.includes(f.id)).length} />
            <Stat label="Sabores agotados" value={all.filter((f) => data.soldOut.includes(f.id)).length} />
            <Stat label="Promos activas" value={promotions.length - data.promosOff.length} />
            <Stat label="Pedidos de ejemplo sin entregar" value={SAMPLE_ORDERS.filter((o) => data.orders[o.id] !== "Entregado").length} />
          </div>
        )}

        {tab === "Pedidos" && (
          <>
            <Note>Pedidos inventados. Los pedidos reales llegan por WhatsApp y no aparecen acá.</Note>
            <ul className="space-y-3">
              {SAMPLE_ORDERS.map((o) => (
                <li key={o.id} className="card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                  <div>
                    <p className="font-semibold">
                      {o.id} · {o.customer}
                    </p>
                    <p className="text-sm text-mist">
                      {o.mode} · {o.detail}
                    </p>
                    <p className="font-semibold">{formatPrice(o.total)}</p>
                  </div>
                  <select
                    aria-label={`Estado del pedido ${o.id}`}
                    className="field !w-auto"
                    value={data.orders[o.id] ?? STATUSES[0]}
                    onChange={(e) => setData((d) => ({ ...d, orders: { ...d.orders, [o.id]: e.target.value } }))}
                  >
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          </>
        )}

        {tab === "Sabores" && (
          <>
            <form onSubmit={addFlavor} className="card mb-4 flex flex-col gap-2 rounded-2xl p-4 sm:flex-row">
              <input className="field" placeholder="Nuevo sabor" aria-label="Nombre del nuevo sabor" value={name} onChange={(e) => setName(e.target.value)} />
              <select className="field sm:!w-56" aria-label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.short}
                  </option>
                ))}
              </select>
              <button type="submit" className="h-12 shrink-0 rounded-full bg-choco px-6 font-semibold text-cream">
                Agregar
              </button>
            </form>
            <input className="field mb-3" type="search" placeholder="Buscar sabor" aria-label="Buscar sabor" value={query} onChange={(e) => setQuery(e.target.value)} />
            <ul className="space-y-2">
              {all
                .filter((f) => normalize(f.name).includes(normalize(query)))
                .map((f) => (
                  <li key={f.id} className="card flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
                    <span>
                      <span className="block font-semibold">{f.name}</span>
                      <span className="block text-sm text-mist">{categories.find((c) => c.id === f.category)?.short}</span>
                    </span>
                    <Toggle label={f.name} on={!data.soldOut.includes(f.id)} texts={["Disponible", "Agotado"]} onClick={() => toggle("soldOut", f.id)} />
                  </li>
                ))}
            </ul>
          </>
        )}

        {tab === "Precios" && <div className="grid gap-3 sm:grid-cols-2">{presentations.map((p) => priceRow(p.id, p.name))}</div>}

        {tab === "Promos" && (
          <div className="space-y-4">
            {promotions.map((p) => (
              <div key={p.id} className="space-y-2">
                {priceRow(p.id, p.title)}
                <div className="flex justify-end">
                  <Toggle label={p.title} on={!data.promosOff.includes(p.id)} texts={["Activa", "Pausada"]} onClick={() => toggle("promosOff", p.id)} />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "Local" && (
          <div className="card space-y-4 rounded-2xl p-5">
            <p>
              <span className="block font-semibold">{brand.fullName}</span>
              <span className="text-mist">{brand.address}</span>
            </p>
            <label className="block text-sm font-semibold">
              Horarios
              <textarea className="field mt-1.5" rows={3} placeholder="Días y horarios de atención" value={data.hours} onChange={(e) => setData((d) => ({ ...d, hours: e.target.value }))} />
            </label>
            <label className="block text-sm font-semibold">
              Costo de envío ($)
              <input className="field mt-1.5" inputMode="numeric" placeholder="Vacío = a confirmar" value={data.fee} onChange={(e) => setData((d) => ({ ...d, fee: e.target.value.replace(/\D/g, "") }))} />
            </label>
          </div>
        )}

        <button
          type="button"
          onClick={() => window.confirm("¿Borrar los cambios de prueba?") && setData(initial)}
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-choco underline-offset-4 hover:underline"
        >
          <RotateCcw size={16} /> Restablecer ejemplo
        </button>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card rounded-2xl p-4">
      <p className="font-display text-4xl font-semibold text-choco">{value}</p>
      <p className="mt-1 text-sm text-mist">{label}</p>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-sm text-mist">{children}</p>;
}

function Toggle({ label, on, texts, onClick }: { label: string; on: boolean; texts: [string, string]; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`h-10 w-28 shrink-0 rounded-full text-sm font-semibold ${on ? "bg-choco text-cream" : "bg-beige/60 text-choco-dark"}`}
    >
      {texts[on ? 0 : 1]}
    </button>
  );
}

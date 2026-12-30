"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { DEMO_ADMIN } from "@/data/admin";

const SESSION_KEY = "sei-tu-virreyes:admin-session";

/** Acceso SIMULADO para la demo: no protege datos reales. */
export function AdminGate({ title, children }: { title: string; children: (logout: () => void) => ReactNode }) {
  const [ready, setReady] = useState(false);
  const [logged, setLogged] = useState(false);
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      setLogged(window.sessionStorage.getItem(SESSION_KEY) === "1");
    } catch {
      /* ignorar */
    }
    setReady(true);
  }, []);

  const session = (on: boolean) => {
    try {
      if (on) window.sessionStorage.setItem(SESSION_KEY, "1");
      else window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignorar */
    }
    setLogged(on);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (user.trim().toLowerCase() === DEMO_ADMIN.user && password === DEMO_ADMIN.password) session(true);
    else setError(true);
  };

  if (!ready) return <main className="min-h-[100svh] bg-warm" />;
  if (logged) return <>{children(() => session(false))}</>;

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-choco-dark px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[1.75rem] bg-warm p-7">
        <Logo height={110} className="mx-auto block" />
        <h1 className="mt-5 text-center font-display text-2xl font-semibold text-choco">{title}</h1>
        <p className="mt-2 text-center text-sm text-mist">Acceso simulado para la demo.</p>
        <label className="mt-5 block text-sm font-semibold text-choco">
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
        <Link href="/" className="mt-4 block text-center text-sm text-mist underline underline-offset-4">
          Volver a la web
        </Link>
      </form>
    </main>
  );
}

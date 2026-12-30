import { Coins, Gift, ReceiptText, Star, Ticket, Users } from "lucide-react";
import { num } from "@/components/loyalty/ui";
import { balance, memberLevel } from "@/lib/loyalty-engine";
import type { LoyaltyState } from "@/types/loyalty";

export function AdminDashboard({ state }: { state: LoyaltyState }) {
  const paid = state.purchases.filter((p) => !p.cancelled);
  const issued = paid.reduce((a, p) => a + p.points, 0);
  const redeemed = state.redemptions.filter((r) => r.status !== "anulado").reduce((a, r) => a + r.cost, 0);
  const cards = [
    { label: "Total de socios", value: state.members.length, icon: Users },
    { label: "Puntos en las cuentas", value: state.members.reduce((a, m) => a + balance(state, m.id), 0), icon: Coins },
    { label: "Compras registradas", value: paid.length, icon: ReceiptText },
    { label: "Puntos entregados", value: issued, icon: Star },
    { label: "Puntos canjeados", value: redeemed, icon: Gift },
    { label: "Recompensas pendientes", value: state.redemptions.filter((r) => r.status === "pendiente" && r.expiresAt >= new Date().toISOString()).length, icon: Ticket },
  ];

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    const key = d.toISOString().slice(0, 7);
    return {
      key,
      label: d.toLocaleDateString("es-AR", { month: "short" }),
      issued: paid.filter((p) => p.date.startsWith(key)).reduce((a, p) => a + p.points, 0),
      used: state.redemptions.filter((r) => r.status !== "anulado" && r.createdAt.startsWith(key)).reduce((a, r) => a + r.cost, 0),
    };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.issued, m.used]));
  const levels = state.config.levels.map((l) => ({ ...l, count: state.members.filter((m) => memberLevel(state, m.id).current.id === l.id).length }));

  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map((c) => (
          <li key={c.label} className="card rounded-2xl p-4">
            <c.icon size={20} className="text-caramel" />
            <p className="mt-2 font-display text-3xl font-semibold text-choco">{num(c.value)}</p>
            <p className="text-xs text-mist">{c.label}</p>
          </li>
        ))}
      </ul>

      <section className="card rounded-2xl p-4">
        <h2 className="font-display text-xl font-semibold text-choco">Puntos por mes</h2>
        <p className="mt-1 flex gap-4 text-xs text-mist">
          <span className="before:mr-1 before:inline-block before:h-2 before:w-2 before:bg-choco">Entregados</span>
          <span className="before:mr-1 before:inline-block before:h-2 before:w-2 before:bg-gold">Canjeados</span>
        </p>
        <div className="mt-3 flex h-40 items-end gap-2">
          {months.map((m) => (
            <div key={m.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div className="flex w-full flex-1 items-end justify-center gap-1">
                <div title={`${num(m.issued)} entregados`} className="w-1/3 rounded-t bg-choco" style={{ height: `${(m.issued / max) * 100}%` }} />
                <div title={`${num(m.used)} canjeados`} className="w-1/3 rounded-t bg-gold" style={{ height: `${(m.used / max) * 100}%` }} />
              </div>
              <span className="text-xs text-mist">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      {state.config.levelsEnabled && (
        <section className="card rounded-2xl p-4">
          <h2 className="font-display text-xl font-semibold text-choco">Socios por nivel</h2>
          <ul className="mt-3 space-y-2">
            {levels.map((l) => (
              <li key={l.id} className="flex items-center gap-3 text-sm">
                <span className="w-20 font-semibold">{l.name}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-choco/10">
                  <span className="block h-full rounded-full bg-caramel" style={{ width: `${(l.count / Math.max(1, state.members.length)) * 100}%` }} />
                </span>
                <span className="w-6 text-right tabular-nums">{l.count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

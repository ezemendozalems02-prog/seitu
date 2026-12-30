import { dateLabel, movementLabel, num } from "@/components/loyalty/ui";
import { history } from "@/lib/loyalty-engine";
import type { LoyaltyState } from "@/types/loyalty";

/** Historial cronológico, del más antiguo al más nuevo, con saldo posterior. */
export function PointsHistory({ state, memberId }: { state: LoyaltyState; memberId: string }) {
  let running = 0;
  const rows = history(state, memberId).map((m) => ({ ...m, after: (running += m.points) }));
  if (!rows.length) return <p className="card rounded-2xl p-5 text-center text-mist">Todavía no hay movimientos.</p>;
  return (
    <ol className="space-y-2">
      {rows.map((m) => (
        <li key={m.id} className="card flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs text-mist">
              {dateLabel(m.date)} · {movementLabel[m.type]}
            </p>
            <p className="break-words text-sm font-semibold">{m.description}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className={`font-bold tabular-nums ${m.points < 0 ? "text-[#a3261b]" : "text-[#2f6b35]"}`}>
              {m.points > 0 ? "+" : ""}
              {num(m.points)}
            </p>
            <p className="text-xs text-mist">Saldo {num(m.after)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

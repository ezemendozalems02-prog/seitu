import { DEMO_PRICES } from "@/data/config";

export function DemoBadge({ className = "" }: { className?: string }) {
  if (!DEMO_PRICES) return null;
  return (
    <p className={`text-[0.85rem] ${className}`}>
      Precios de demostración, no oficiales. El local confirma el valor final por WhatsApp.
    </p>
  );
}

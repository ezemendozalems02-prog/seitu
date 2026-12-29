import { Apple, Leaf, WheatOff } from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { SectionHeading } from "@/components/SectionHeading";
import { brand } from "@/data/brand";
import { inquiryUrl } from "@/lib/order";

const options = [
  {
    icon: WheatOff,
    title: "Sin TACC",
    text: "Tenemos alternativas sin TACC. Consultanos qué sabores hay hoy y cómo se preparan.",
    ask: "sin TACC",
    box: "bg-choco text-cream",
    body: "text-beige",
    button: "bg-cream text-choco hover:bg-beige",
  },
  {
    icon: Apple,
    title: "Opciones dietéticas",
    text: "Para darte el gusto a tu manera. Preguntanos por las opciones dietéticas disponibles.",
    ask: "dietéticas",
    box: "bg-beige text-choco-dark",
    body: "text-choco",
    button: "bg-choco text-cream hover:bg-choco-dark",
  },
  {
    icon: Leaf,
    title: "Opciones veganas",
    text: "También hay helado para vos. Escribinos y te contamos qué alternativas veganas tenemos.",
    ask: "veganas",
    box: "bg-cream text-choco",
    body: "text-mist",
    button: "bg-choco text-cream hover:bg-choco-dark",
  },
];

export function SpecialOptionsSection() {
  return (
    <section id="opciones" className="py-14 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading title="Un sabor para cada momento." description="Contamos con alternativas sin TACC, dietéticas y veganas." />
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
          {options.map((o) => (
            <article key={o.title} className={`flex flex-col rounded-[1.5rem] p-6 sm:p-7 ${o.box}`}>
              <o.icon size={34} strokeWidth={1.4} />
              <h3 className="mt-5 font-display text-[1.7rem] font-semibold leading-tight md:mt-10">{o.title}</h3>
              <p className={`mt-2 flex-1 leading-relaxed ${o.body}`}>{o.text}</p>
              <a
                href={inquiryUrl(`¡Hola ${brand.name}! Quería consultar por las opciones ${o.ask} disponibles.`)}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[0.9rem] font-semibold transition-colors ${o.button}`}
              >
                <WhatsAppIcon size={18} /> Consultar
              </a>
            </article>
          ))}
        </div>
        <p className="mt-5 max-w-2xl text-[0.9rem] leading-relaxed text-mist">
          Si tenés celiaquía, alergias o alguna restricción, confirmá siempre con el local antes de hacer tu pedido.
        </p>
      </div>
    </section>
  );
}

import { ArrowUpRight, Clock, Star } from "lucide-react";
import type { ReactNode } from "react";
import { GoogleIcon, InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { brand } from "@/data/brand";
import { inquiryUrl } from "@/lib/order";

export function ContactSection() {
  const linked = brand.apps.filter((a) => a.url);
  const unlinked = brand.apps.filter((a) => !a.url);

  return (
    <section id="resenas" className="bg-choco py-14 text-cream sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-20">
        {brand.googleReviewUrl && (
          <div className="rounded-[1.75rem] bg-warm px-6 py-10 text-center text-choco sm:px-10 sm:py-12">
            <GoogleIcon size={46} className="mx-auto" />
            <h2 className="mt-5 text-balance font-display text-[2.1rem] font-semibold leading-[1.08] sm:text-5xl">Dejanos una reseña</h2>
            <p className="mx-auto mt-3 max-w-sm text-pretty text-lg leading-relaxed text-mist">
              ¿Qué te pareció tu helado? Tu opinión nos ayuda a mejorar.
            </p>
            <div className="mt-5 flex justify-center gap-1.5 text-[#f5b301]" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => (
                <Star key={n} size={28} fill="currentColor" strokeWidth={0} />
              ))}
            </div>
            <a
              href={brand.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex h-14 items-center gap-2.5 rounded-full bg-choco px-7 font-semibold text-cream transition-colors hover:bg-choco-dark"
            >
              Opinar en Google <ArrowUpRight size={20} />
            </a>
          </div>
        )}

        <div>
          <ul className="divide-y divide-cream/15 border-y border-cream/15">
            <Row
              href={brand.instagram.url}
              icon={<InstagramIcon size={24} />}
              badge="bg-[linear-gradient(45deg,#feda75,#fa7e1e_25%,#d62976_55%,#962fbf_80%,#4f5bd5)]"
              title="Instagram"
              text={brand.instagram.handle}
            />
            <Row href={inquiryUrl()} icon={<WhatsAppIcon size={25} />} badge="bg-wa" title="WhatsApp" text={brand.whatsappDisplay} />
            {linked.map((a) => (
              <Row key={a.name} href={a.url} icon={<ArrowUpRight size={24} />} badge="bg-caramel" title={a.name} text="Pedí desde la app" />
            ))}
          </ul>
          <p className="mt-6 leading-relaxed text-beige">
            <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-beige/40 underline-offset-4 transition hover:text-cream">
              {brand.address}
            </a>
          </p>
          {brand.hours.length > 0 && (
            <div className="mt-5 flex gap-3 text-beige">
              <Clock size={20} className="mt-0.5 shrink-0" />
              <ul className="space-y-1">
                {brand.hours.map((h) => (
                  <li key={h.days}>
                    <span className="font-semibold text-cream">{h.days}:</span> {h.time}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {unlinked.length > 0 && (
            <p className="mt-3 leading-relaxed text-beige">
              También nos encontrás en <span className="font-semibold text-cream">{unlinked.map((a) => a.name).join(" y ")}</span>.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Row({ href, icon, badge, title, text }: { href: string; icon: ReactNode; badge: string; title: string; text: string }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-5">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${badge}`}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{title}</span>
          <span className="block break-words text-[0.95rem] text-beige">{text}</span>
        </span>
        <ArrowUpRight size={20} className="shrink-0 text-beige transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </li>
  );
}

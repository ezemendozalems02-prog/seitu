import { ArrowUpRight, Clock, MapPin, Star } from "lucide-react";
import type { ReactNode } from "react";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { brand } from "@/data/brand";
import { inquiryUrl } from "@/lib/order";

export function ContactSection() {
  const linked = brand.apps.filter((a) => a.url);
  const unlinked = brand.apps.filter((a) => !a.url);

  return (
    <section id="ubicacion" className="bg-choco py-14 text-cream sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <h2 className="font-display text-[2.1rem] font-semibold leading-[1.08] sm:text-5xl">{brand.fullName}</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-beige sm:text-xl">{brand.address}</p>
          <a
            href={brand.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex h-14 items-center gap-2.5 rounded-full bg-cream px-7 font-semibold text-choco transition-colors hover:bg-beige"
          >
            <MapPin size={20} /> Cómo llegar
          </a>
          {brand.hours.length > 0 && (
            <div className="mt-8 flex gap-3 text-beige">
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
        </div>

        <div>
          <ul className="divide-y divide-cream/15 border-y border-cream/15">
            <Row href={inquiryUrl()} icon={<WhatsAppIcon size={24} />} title="WhatsApp" text={brand.whatsappDisplay} />
            <Row href={brand.instagram.url} icon={<InstagramIcon size={24} />} title="Instagram" text={brand.instagram.handle} />
            {linked.map((a) => (
              <Row key={a.name} href={a.url} icon={<ArrowUpRight size={24} />} title={a.name} text="Pedí desde la app" />
            ))}
            {brand.googleReviewUrl && (
              <Row href={brand.googleReviewUrl} icon={<Star size={24} />} title="Dejanos tu reseña" text="Contanos tu experiencia en Google" />
            )}
          </ul>
          {unlinked.length > 0 && (
            <p className="mt-5 leading-relaxed text-beige">
              También nos encontrás en <span className="font-semibold text-cream">{unlinked.map((a) => a.name).join(" y ")}</span>.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Row({ href, icon, title, text }: { href: string; icon: ReactNode; title: string; text: string }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-5">
        <span className="shrink-0 text-beige">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{title}</span>
          <span className="block break-words text-[0.95rem] text-beige">{text}</span>
        </span>
        <ArrowUpRight size={20} className="shrink-0 text-beige transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </li>
  );
}

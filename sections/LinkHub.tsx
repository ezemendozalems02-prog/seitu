"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bike, BookOpen, Gift, Leaf, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { Logo } from "@/components/Logo";
import { SmartImage } from "@/components/SmartImage";
import { PHOTOS, brand } from "@/data/brand";
import { scrollToId } from "@/hooks/useUi";
import { inquiryUrl } from "@/lib/order";

interface LinkItem {
  title: string;
  subtitle: string;
  icon: ReactNode;
  /** id de sección o URL externa */
  to: string;
  featured?: boolean;
}

const links: LinkItem[] = [
  { title: "Nuestra carta", subtitle: "Conocé todos nuestros sabores.", icon: <BookOpen size={22} strokeWidth={1.6} />, to: "carta" },
  { title: "Pedir delivery", subtitle: "Elegí tus favoritos y recibilos en casa.", icon: <Bike size={24} strokeWidth={1.6} />, to: "delivery", featured: true },
  { title: "Promociones", subtitle: "Descubrí nuestras propuestas especiales.", icon: <Gift size={22} strokeWidth={1.6} />, to: "promociones" },
  { title: "Opciones especiales", subtitle: "Sin TACC, dietéticos y veganos.", icon: <Leaf size={22} strokeWidth={1.6} />, to: "opciones" },
  { title: "Instagram", subtitle: "Seguinos y descubrí nuestras novedades.", icon: <InstagramIcon size={22} />, to: brand.instagram.url },
  { title: "Cómo llegar", subtitle: "Encontranos en Virreyes.", icon: <MapPin size={22} strokeWidth={1.6} />, to: brand.mapsUrl },
  { title: "WhatsApp", subtitle: "Hacé tu pedido o consultanos.", icon: <WhatsAppIcon size={22} />, to: inquiryUrl() },
];

export function LinkHub() {
  return (
    <section id="inicio" className="relative lg:grid lg:min-h-[100svh] lg:grid-cols-2">
      {/* Foto + marca */}
      <div className="relative isolate flex min-h-[max(74svh,34rem)] flex-col justify-between overflow-hidden bg-choco px-5 pb-14 pt-[calc(env(safe-area-inset-top)+1rem)] sm:px-8 lg:min-h-full lg:p-12">
        <SmartImage
          image={PHOTOS.hero}
          alt="Cucurucho de helado artesanal"
          width={1100}
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
          className="!absolute inset-0 -z-20"
          imgClassName="object-[50%_30%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-choco-dark from-15% via-choco-dark/75 via-45% to-transparent to-75%" />

        <Logo height={68} className="self-start" />

        <motion.div
          initial={{ y: 18 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[0.92rem] font-medium leading-snug text-cream">
            <span className="uppercase">{brand.tagline}</span>
            <br />
            {brand.area}
          </p>
          <h1 className="mt-3 max-w-xl text-balance font-display text-[clamp(2.1rem,9.6vw,3rem)] font-semibold uppercase leading-[1.04] text-cream lg:text-[clamp(2.6rem,4.3vw,4.2rem)]">
            {brand.headline}
          </h1>
          <p className="mt-3 max-w-md text-pretty text-base leading-relaxed text-cream/90 sm:text-lg">{brand.subheadline}</p>
        </motion.div>
      </div>

      {/* Accesos */}
      <div className="relative -mt-7 rounded-t-[1.75rem] bg-warm px-4 pb-10 pt-5 sm:px-8 lg:mt-0 lg:flex lg:flex-col lg:justify-center lg:rounded-none lg:px-12 lg:pb-12 lg:pt-24">
        <ul className="mx-auto grid w-full max-w-xl grid-cols-2 gap-2.5 sm:gap-3">
          {links.map((link, i) => (
            <motion.li
              key={link.title}
              initial={{ y: 14 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className={link.featured ? "order-first col-span-2" : ""}
            >
              <HubLink link={link} />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function HubLink({ link }: { link: LinkItem }) {
  const external = link.to.startsWith("http");
  const cls = `group flex h-full w-full text-left transition-all duration-300 active:scale-[0.98] ${
    link.featured
      ? "items-center gap-4 rounded-[1.4rem] bg-choco p-5 text-cream shadow-[0_18px_36px_-18px_rgba(84,36,22,0.9)] hover:bg-choco-dark sm:p-6"
      : "flex-col items-start gap-3 rounded-[1.25rem] card p-4 text-choco hover:border-caramel/50 hover:bg-cream"
  }`;
  const content = (
    <>
      <span
        className={`flex shrink-0 items-center justify-center rounded-full ${
          link.featured ? "h-14 w-14 bg-beige text-choco" : "h-11 w-11 bg-beige/50 text-choco"
        }`}
      >
        {link.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block font-display font-semibold leading-tight ${link.featured ? "text-[1.6rem]" : "text-[1.12rem] sm:text-xl"}`}>
          {link.title}
        </span>
        <span className={`mt-1 block leading-snug ${link.featured ? "text-[0.95rem] text-beige" : "text-[0.84rem] text-mist"}`}>
          {link.subtitle}
        </span>
      </span>
      {link.featured && <ArrowRight size={22} className="shrink-0 text-beige transition-transform duration-300 group-hover:translate-x-1" />}
    </>
  );
  return external ? (
    <a href={link.to} target="_blank" rel="noopener noreferrer" className={cls}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={() => scrollToId(link.to)} className={cls}>
      {content}
    </button>
  );
}

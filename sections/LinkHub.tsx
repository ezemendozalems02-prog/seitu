"use client";

import { motion } from "framer-motion";
import { Bike, BookOpen, ChevronRight, Gift, Leaf, Star } from "lucide-react";
import type { ReactNode } from "react";
import { GoogleIcon, InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { Logo } from "@/components/Logo";
import { SmartImage } from "@/components/SmartImage";
import { PHOTOS, brand } from "@/data/brand";
import { scrollToId } from "@/hooks/useUi";
import { inquiryUrl } from "@/lib/order";

interface LinkItem {
  title: string;
  subtitle: ReactNode;
  icon: ReactNode;
  /** fondo del círculo del ícono */
  badge: string;
  /** id de sección o URL externa */
  to: string;
  featured?: boolean;
}

const own = "bg-choco text-cream";

/** Orden pensado para quien escanea el QR sentado en la mesa. */
const links: LinkItem[] = [
  { title: "Nuestra carta", subtitle: "Conocé todos nuestros sabores", icon: <BookOpen size={21} strokeWidth={1.7} />, badge: own, to: "carta", featured: true },
  ...(brand.googleReviewUrl
    ? [{ title: "Dejanos una reseña", subtitle: <Stars />, icon: <GoogleIcon size={23} />, badge: "bg-white ring-1 ring-choco/10", to: brand.googleReviewUrl }]
    : []),
  { title: "Instagram", subtitle: brand.instagram.handle, icon: <InstagramIcon size={23} />, badge: "bg-[linear-gradient(45deg,#feda75,#fa7e1e_25%,#d62976_55%,#962fbf_80%,#4f5bd5)] text-white", to: brand.instagram.url },
  { title: "WhatsApp", subtitle: "Hacé tu pedido o consultanos", icon: <WhatsAppIcon size={24} />, badge: "bg-wa text-white", to: inquiryUrl() },
  { title: "Promociones", subtitle: "Nuestras propuestas especiales", icon: <Gift size={21} strokeWidth={1.7} />, badge: own, to: "promociones" },
  { title: "Pedir delivery", subtitle: "Tus favoritos, también en casa", icon: <Bike size={22} strokeWidth={1.7} />, badge: own, to: "delivery" },
  { title: "Opciones especiales", subtitle: "Sin TACC, dietéticos y veganos", icon: <Leaf size={21} strokeWidth={1.7} />, badge: own, to: "opciones" },
];

export function LinkHub() {
  return (
    <section
      id="inicio"
      className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-choco-dark px-4 pb-8 pt-[calc(env(safe-area-inset-top)+1.75rem)] text-cream lg:py-12"
    >
      <SmartImage
        image={PHOTOS.hero}
        alt=""
        width={1100}
        sizes="100vw"
        priority
        className="!absolute inset-0 -z-20"
        imgClassName="object-[50%_30%]"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-choco-dark/15 via-choco-dark/80 via-22% to-choco-dark" />

      <motion.div
        initial={{ y: 14 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="flex w-full max-w-[27rem] flex-col items-center text-center"
      >
        <div className="flex h-[6.5rem] w-[6.5rem] items-center justify-center overflow-hidden rounded-full bg-warm shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7)] outline outline-1 outline-offset-4 outline-gold">
          <Logo height={brand.logo ? 80 : 46} className="max-w-[5.4rem] items-center" />
        </div>
        <h1 className="mt-5 font-display text-[1.9rem] font-semibold leading-tight sm:text-4xl">{brand.name}</h1>
        <p className="mt-1 text-pretty text-[0.98rem] leading-snug text-cream">{brand.headline}</p>
      </motion.div>

      <ul className="mt-6 grid w-full max-w-[27rem] gap-2.5">
        {links.map((link, i) => (
          <motion.li
            key={link.title}
            initial={{ y: 16 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
          >
            <HubLink link={link} />
          </motion.li>
        ))}
      </ul>

      <p className="mt-5 text-center text-[0.84rem] text-beige">
        {brand.tagline} · {brand.area}
      </p>
    </section>
  );
}

function Stars() {
  return (
    <span className="flex flex-wrap items-center justify-center gap-1.5">
      <span className="flex gap-px text-[#f5b301]" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((n) => (
          <Star key={n} size={13} fill="currentColor" strokeWidth={0} />
        ))}
      </span>
      <span className="whitespace-nowrap">Contanos en Google</span>
    </span>
  );
}

function HubLink({ link }: { link: LinkItem }) {
  const cls = `group flex min-h-[3.9rem] w-full items-center gap-2 rounded-full p-2 text-choco shadow-[0_12px_26px_-16px_rgba(0,0,0,0.9)] transition duration-300 hover:-translate-y-0.5 active:scale-[0.98] ${
    link.featured ? "bg-beige hover:bg-cream" : "bg-warm hover:bg-cream"
  }`;
  const content = (
    <>
      <span className={`flex h-[2.9rem] w-[2.9rem] shrink-0 items-center justify-center rounded-full ${link.badge}`}>{link.icon}</span>
      <span className="min-w-0 flex-1 text-center">
        <span className="block text-[1.04rem] font-semibold leading-tight">{link.title}</span>
        <span className={`mt-0.5 block text-[0.82rem] leading-tight ${link.featured ? "text-choco" : "text-mist"}`}>{link.subtitle}</span>
      </span>
      <span className="flex w-7 shrink-0 justify-center min-[375px]:w-[2.9rem]">
        <ChevronRight size={19} className="text-caramel-deep transition-transform duration-300 group-hover:translate-x-0.5" />
      </span>
    </>
  );
  return link.to.startsWith("http") ? (
    <a href={link.to} target="_blank" rel="noopener noreferrer" className={cls}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={() => scrollToId(link.to)} className={cls}>
      {content}
    </button>
  );
}

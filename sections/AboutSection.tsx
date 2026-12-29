import { Reveal } from "@/components/Reveal";
import { SmartImage } from "@/components/SmartImage";
import { PHOTOS } from "@/data/brand";
import { flavors } from "@/data/flavors";

export function AboutSection() {
  return (
    <section id="nosotros" className="bg-cream py-14 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-9 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <Reveal className="grid aspect-[8/7] grid-cols-[1.45fr_1fr] grid-rows-2 gap-2.5 sm:gap-4">
          <SmartImage
            image={PHOTOS.aboutMain}
            alt="Cucurucho con dos bochas de helado"
            width={800}
            sizes="(max-width: 1024px) 60vw, 30vw"
            className="row-span-2 h-full min-h-0 rounded-[1.5rem]"
          />
          <SmartImage image={PHOTOS.aboutTub} alt="Helado de crema recién servido" width={500} sizes="(max-width: 1024px) 40vw, 20vw" className="h-full min-h-0 rounded-[1.5rem]" />
          <SmartImage image={PHOTOS.aboutPots} alt="Potes de helado" width={500} sizes="(max-width: 1024px) 40vw, 20vw" className="h-full min-h-0 rounded-[1.5rem]" />
        </Reveal>

        <div>
          <h2 className="text-balance font-display text-[2.1rem] font-semibold leading-[1.08] text-choco sm:text-5xl">
            El placer de compartir algo rico.
          </h2>
          <p className="mt-5 text-pretty text-lg leading-relaxed text-mist">
            En Sei Tu Virreyes creemos que los mejores momentos se disfrutan compartiendo. Por eso ofrecemos una gran
            variedad de sabores para que cada persona encuentre su favorito y convierta cualquier momento en algo especial.
          </p>
          <p className="mt-7 border-t border-choco/15 pt-5 font-display text-2xl font-semibold text-choco">
            {flavors.length} opciones en nuestra carta
          </p>
        </div>
      </div>
    </section>
  );
}

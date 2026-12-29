import { Reveal } from "@/components/Reveal";

export function SectionHeading({
  title,
  description,
  tone = "dark",
}: {
  title: string;
  description?: string;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  return (
    <Reveal className="mb-8 max-w-2xl sm:mb-12">
      <h2
        className={`text-balance font-display text-[2.1rem] font-semibold leading-[1.08] sm:text-5xl ${light ? "text-cream" : "text-choco"}`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-3 text-pretty text-base leading-relaxed sm:mt-4 sm:text-lg ${light ? "text-beige" : "text-mist"}`}>
          {description}
        </p>
      )}
    </Reveal>
  );
}

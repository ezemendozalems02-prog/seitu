import { brand } from "@/data/brand";

/**
 * Logo de la marca. Cuando `brand.logo` tiene un archivo, se muestra esa imagen.
 * Mientras tanto se muestra el nombre escrito, como espacio provisorio.
 */
export function Logo({
  height = 44,
  tone = "dark",
  className = "",
}: {
  height?: number;
  /** "dark" = sobre fondo claro · "light" = sobre fondo oscuro */
  tone?: "dark" | "light";
  className?: string;
}) {
  const src = tone === "light" ? brand.logoOnDark || brand.logo : brand.logo;
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={brand.fullName}
        style={{ height, width: "auto" }}
        className={`select-none object-contain ${className}`}
        draggable={false}
      />
    );
  }
  return (
    <span
      className={`inline-flex flex-col whitespace-nowrap font-display leading-none ${tone === "light" ? "text-cream" : "text-choco"} ${className}`}
      style={{ fontSize: height * 0.62 }}
    >
      <span className="font-semibold">Sei Tu</span>
      <span className="mt-[0.16em] font-sans text-[0.42em] font-medium">Virreyes</span>
    </span>
  );
}

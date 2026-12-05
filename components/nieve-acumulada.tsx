import { cn } from "@/lib/utils";

/**
 * Nieve acumulada para bordes, solo en temporada navideña.
 * - "suelo": montículos al pie de una sección (fin del carrusel). Una capa de
 *   nieve y delante el color de la página, así queda un filo blanco que se ve
 *   tanto en claro como en oscuro.
 * - "techo": nieve colgando del borde de arriba con carámbanos (footer).
 */
export function NieveAcumulada({
  variante,
  className,
}: {
  variante: "suelo" | "techo";
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      className={cn("pointer-events-none hidden w-full navidad:block", className)}
    >
      {variante === "suelo" ? (
        <>
          <path
            d="M0 48V20C70 8 150 6 230 16S380 30 470 18 640 2 740 12 900 30 1000 20 1160 4 1250 12 1390 26 1440 18V48Z"
            fill="var(--nieve)"
          />
          <path
            d="M0 48V30C90 20 170 18 260 26S420 38 520 30 700 16 800 24 960 38 1060 30 1220 18 1320 24 1410 32 1440 28V48Z"
            fill="var(--background)"
          />
        </>
      ) : (
        <path
          d="M0 0H1440V14Q1400 19 1352 15L1345 32 1338 16Q1230 10 1120 17L1113 28 1106 17Q980 22 851 15L844 36 837 15Q700 8 552 14L545 26 538 14Q410 20 283 16L276 30 269 16Q140 8 0 13Z"
          fill="var(--nieve)"
        />
      )}
    </svg>
  );
}

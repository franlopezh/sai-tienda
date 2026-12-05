import Link from "next/link";
import { ArrowRight, CalendarDays, Info, Snowflake } from "lucide-react";
import { PromoVideo } from "@/components/promo-video";
import { FlyerVentisca } from "@/components/flyer-ventisca";
import { PROMO_SIN_ENGANCHE, type FasePromo } from "@/lib/promo";
import { cn } from "@/lib/utils";

/**
 * Banner de la promo de enganche $0 en el inicio: texto + flyer (+ video si
 * la promo trae). La home decide si se muestra según la fase (lib/promo.ts) y
 * dónde va (`className`); aquí solo cambia el tono entre "ya viene" y "ya
 * comenzó".
 */
export function PromoSinEnganche({
  fase,
  className,
}: {
  fase: FasePromo;
  className?: string;
}) {
  const activa = fase === "activa";
  const p = PROMO_SIN_ENGANCHE;
  const fechas = `${p.fechas.charAt(0).toUpperCase()}${p.fechas.slice(1)}`;

  return (
    <section className={cn("mx-auto max-w-6xl px-4", className)}>
      <div className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-800 to-blue-900 p-6 text-white shadow-2xl ring-1 ring-white/15 navidad:ring-2 navidad:ring-plata/60 md:grid-cols-[1fr_auto] md:p-10">
        {/* Temporada navideña: copos grandes de fondo. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden navidad:block">
          <Snowflake className="absolute -left-6 -top-6 h-32 w-32 text-white/[0.06]" />
          <Snowflake className="absolute bottom-6 left-1/3 h-16 w-16 text-white/[0.07]" />
          <Snowflake className="absolute -bottom-10 right-1/4 h-40 w-40 text-white/[0.05] max-md:hidden" />
        </div>

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider ring-1 ring-white/20">
            <CalendarDays className="h-3.5 w-3.5" />
            {activa ? `¡Ya comenzó! · ${p.termina}` : `Muy pronto · ${p.fechas}`}
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            {p.nombre}:{" "}
            <span className="text-red-400 navidad:texto-escarcha">{p.beneficio}</span>
          </h2>
          <p className="mt-3 max-w-md text-base text-blue-100">
            {activa
              ? `Solo ${p.fechas}, ${p.descripcionArticulos} se van sin enganche. Financias el 100% y pagas en semanas.`
              : `${fechas}, ${p.descripcionArticulos} se van sin enganche. Encuentra todo lo que necesitas.`}
          </p>
          <Link
            href="/sin-enganche"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-blue-800 shadow-md transition hover:bg-blue-50"
          >
            {activa ? "Ver artículos sin enganche" : "Ver artículos participantes"}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-5 flex max-w-md gap-2 rounded-lg bg-white/10 px-3 py-2.5 text-xs leading-relaxed text-blue-100 ring-1 ring-white/15">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {p.disclaimerCorto}{" "}
              <Link href="/sin-enganche#bases" className="font-semibold underline underline-offset-2 hover:text-white">
                Ver bases
              </Link>
            </span>
          </p>
        </div>

        {/* Con video, columnas en proporción a cada pieza para que queden a
            la misma altura; sin video, solo el flyer. */}
        <div
          className={cn(
            "relative mx-auto grid gap-3",
            p.video
              ? "grid-cols-[1.42fr_1fr] md:w-[30rem] lg:w-[34rem]"
              : "w-56 sm:w-60 lg:w-64"
          )}
        >
          {/* En temporada navideña entra con la ventisca y el saludo. */}
          <FlyerVentisca
            flyer={p.flyer}
            alt={`Flyer ${p.nombre}: ${p.beneficio} ${p.fechas}`}
            aspecto={p.flyerAspecto}
          />
          {p.video && (
            <PromoVideo
              src={p.video}
              poster={p.videoPoster ?? ""}
              label={`Video ${p.nombre}: ${p.beneficio} ${p.fechas}`}
              className="aspect-[9/16] rounded-2xl ring-1 ring-white/20"
            />
          )}
        </div>
      </div>
    </section>
  );
}

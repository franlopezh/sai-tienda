"use client";

import { useEffect, useRef, useState } from "react";
import { useNieve, useTemporadaNavidad } from "@/lib/nieve";
import {
  animarVentisca,
  bienvenidaAbierta,
  FIN_BIENVENIDA,
  VENTISCA,
  type Ventisca,
} from "@/lib/ventisca";
import { cn } from "@/lib/utils";

type Fase = "espera" | "ventisca" | "rafaga" | "flyer";

/**
 * Flyer del banner con intro de ventisca en temporada navideña: primero
 * "Market SAI te desea ¡Feliz Navidad!" entre la nieve y luego una ráfaga
 * revela el flyer. Una vez por carga, cuando el banner se ve y ya no está la
 * bienvenida encima. Tocarlo adelanta la ráfaga. Con la nieve apagada (o
 * "reducir movimiento" sin prenderla) el saludo solo se desvanece. Fuera de
 * temporada es el flyer normal.
 */
export function FlyerVentisca({
  flyer,
  alt,
  aspecto,
}: {
  flyer: string;
  alt: string;
  aspecto: number;
}) {
  const temporada = useTemporadaNavidad();
  const nieve = useNieve();
  const cajaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ventisca = useRef<Ventisca | null>(null);
  const [fase, setFase] = useState<Fase>("espera");
  const faseRef = useRef(fase);
  const arranco = fase !== "espera";
  const saludoFuera = fase === "rafaga" || fase === "flyer";

  useEffect(() => {
    faseRef.current = fase;
  }, [fase]);

  // Arranca cuando al menos la mitad del banner está a la vista.
  useEffect(() => {
    if (!temporada) return;
    const caja = cajaRef.current;
    if (!caja) return;
    let visible = false;
    const intentar = () => {
      if (!visible || bienvenidaAbierta()) return;
      limpiar();
      setFase("ventisca");
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        intentar();
      },
      { threshold: 0.5 }
    );
    function limpiar() {
      io.disconnect();
      window.removeEventListener(FIN_BIENVENIDA, intentar);
    }
    io.observe(caja);
    window.addEventListener(FIN_BIENVENIDA, intentar);
    return limpiar;
  }, [temporada]);

  useEffect(() => {
    if (fase === "ventisca") {
      const t = setTimeout(() => setFase("rafaga"), VENTISCA.saludoMs);
      return () => clearTimeout(t);
    }
    if (fase === "rafaga") {
      ventisca.current?.rafaga();
      const t = setTimeout(() => setFase("flyer"), VENTISCA.rafagaMs);
      return () => clearTimeout(t);
    }
  }, [fase]);

  // La ventisca lleva su propio reloj: no se reinicia en cada fase.
  useEffect(() => {
    if (!arranco || !nieve || faseRef.current !== "ventisca") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const v = animarVentisca(canvas);
    ventisca.current = v;
    return () => {
      v.detener();
      ventisca.current = null;
    };
  }, [arranco, nieve]);

  return (
    <div
      ref={cajaRef}
      className="relative overflow-hidden rounded-2xl ring-1 ring-white/20"
      style={{ aspectRatio: aspecto }}
    >
      <a
        href={flyer}
        target="_blank"
        rel="noopener"
        className="block h-full transition hover:opacity-95"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={flyer}
          alt={alt}
          loading="lazy"
          className={cn(
            "h-full w-full object-cover transition-[opacity,filter,transform] delay-150 duration-1000 ease-out",
            !saludoFuera && "navidad:scale-105 navidad:opacity-0 navidad:blur-lg"
          )}
        />
      </a>

      {/* Saludo: visible desde el primer pintado en temporada (CSS), para no
          enseñar el flyer y luego taparlo. */}
      <button
        type="button"
        aria-label="Ver el flyer"
        onClick={() => setFase((f) => (f === "flyer" ? f : "rafaga"))}
        className={cn(
          "absolute inset-0 hidden flex-col items-center justify-center bg-[radial-gradient(120%_75%_at_50%_0%,#1e40af_0%,#0b1a45_55%,#050b1f_100%)] px-4 text-center transition-opacity duration-700 navidad:flex",
          fase === "flyer" && "pointer-events-none opacity-0"
        )}
      >
        <SaludoNavidad fuera={saludoFuera} />
      </button>

      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}

/**
 * "Market SAI te desea ¡Feliz Navidad!". `fuera`: la ráfaga se lo lleva.
 * `grande` para la bienvenida a pantalla completa.
 */
export function SaludoNavidad({
  fuera,
  grande = false,
}: {
  fuera: boolean;
  grande?: boolean;
}) {
  return (
    <span
      className={cn(
        "flex flex-col items-center transition-[opacity,filter,translate] duration-[900ms] ease-in",
        fuera && "opacity-0 blur-sm motion-safe:translate-x-1/2"
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/logo/market-sai.png"
        alt="Market SAI"
        className={cn(
          "brightness-0 invert drop-shadow-[0_0_10px_rgba(125,211,252,0.85)]",
          grande ? "w-44 md:w-60" : "w-32"
        )}
      />
      <span
        className={cn(
          "mt-4 font-semibold uppercase text-sky-200",
          grande
            ? "text-xs tracking-[0.4em] md:mt-6 md:text-sm"
            : "text-[11px] tracking-[0.35em]"
        )}
      >
        te desea
      </span>
      <span
        className={cn(
          "texto-escarcha mt-1 font-heading font-bold leading-tight drop-shadow-[0_0_14px_rgba(125,211,252,0.55)]",
          grande ? "text-6xl md:mt-2 md:text-8xl" : "text-4xl"
        )}
      >
        ¡Feliz
        <br />
        Navidad!
      </span>
    </span>
  );
}

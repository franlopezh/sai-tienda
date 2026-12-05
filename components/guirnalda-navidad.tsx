"use client";

import { useEffect, useRef } from "react";
import { esTemporadaNavidad } from "@/lib/temporada";
import { cn } from "@/lib/utils";

// Fríos, con un rojo cada seis focos para el toque navideño.
const COLORES = ["azul", "hielo", "blanco", "azul", "lila", "rojo"] as const;
// Suficientes para un monitor ancho (34px cada uno); lo que sobra se recorta.
const FOCOS = 80;
// Como las series de verdad: cambian de modo solas. Un minuto por modo (lo
// pidió el owner; cada 7 s se sentía muy rápido).
const MODOS = ["destello", "carrera", "respiro", "alterno"] as const;
const CADA_MS = 60_000;

/**
 * Guirnalda de focos que cuelga bajo el header en temporada navideña.
 * Los modos son CSS (globals.css: .guirnalda[data-modo]); aquí solo se rota
 * el atributo, directo en el DOM para no re-renderizar 80 focos. Con
 * "reducir movimiento" quedan prendidos fijos.
 */
export function GuirnaldaNavidad({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!esTemporadaNavidad()) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const t = setInterval(() => {
      i = (i + 1) % MODOS.length;
      if (ref.current) ref.current.dataset.modo = MODOS[i];
    }, CADA_MS);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-modo={MODOS[0]}
      className={cn(
        "guirnalda pointer-events-none hidden h-8 overflow-x-clip navidad:block",
        className
      )}
    >
      <div className="flex gap-[25px] pl-[12.5px]">
        {Array.from({ length: FOCOS }, (_, i) => (
          <span
            key={i}
            className={`foco foco-${COLORES[i % COLORES.length]}`}
            style={{ "--i": i } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}

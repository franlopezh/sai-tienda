"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { SaludoNavidad } from "@/components/flyer-ventisca";
import { PROMO_SIN_ENGANCHE, promoSinEngancheActiva } from "@/lib/promo";
import { useNieve } from "@/lib/nieve";
import { esTemporadaNavidad } from "@/lib/temporada";
import {
  animarVentisca,
  FIN_BIENVENIDA,
  VENTISCA,
  type Ventisca,
} from "@/lib/ventisca";
import { cn } from "@/lib/utils";

// La confirmación de solicitud redirige a WhatsApp: ahí no se interrumpe.
const RUTAS_EXCLUIDAS = ["/solicitud"];
// Con red lenta no se abre una ventana vacía: si el flyer no carga a tiempo,
// no sale.
const TIMEOUT_CARGA_MS = 6000;
const FADE_MS = 300;

/**
 * saludo: "Market SAI te desea ¡Feliz Navidad!" entre la ventisca.
 * revelar: la ráfaga se lleva el saludo y deja el flyer (si hay promo) o la
 * tienda. cerrando: se desvanece al cerrar el flyer.
 */
type Fase = "cerrado" | "saludo" | "revelar" | "cerrando";

/**
 * Bienvenida al abrir la tienda (carga completa, no en la navegación interna):
 * - En temporada navideña, primero el saludo con la ventisca; luego el flyer
 *   si la promo está activa, o directo a la tienda.
 * - Fuera de temporada, solo el flyer mientras la promo está activa.
 * Igual que el video, sale aunque el sistema pida "reducir movimiento"; ahí
 * no hay ventisca (sigue el copo de la nieve) ni zoom.
 */
export function BienvenidaIntro() {
  const p = PROMO_SIN_ENGANCHE;
  const nieve = useNieve();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ventisca = useRef<Ventisca | null>(null);
  const promoActiva = useRef(false);
  const flyerListo = useRef(false);
  const [fase, setFase] = useState<Fase>("cerrado");
  const [conSaludo, setConSaludo] = useState(false);
  const [conFlyer, setConFlyer] = useState(false);
  const faseRef = useRef(fase);
  const abierta = fase !== "cerrado";
  // Sin flyer, la tienda queda libre en cuanto sopla la ráfaga.
  const bloquea = fase === "saludo" || (fase === "revelar" && conFlyer);

  useEffect(() => {
    faseRef.current = fase;
  }, [fase]);

  const revelar = useCallback(() => {
    if (faseRef.current !== "saludo") return;
    setConFlyer(promoActiva.current && flyerListo.current);
    setFase("revelar");
  }, []);

  const cerrar = useCallback(() => {
    setFase((f) => (f === "revelar" || f === "saludo" ? "cerrando" : f));
  }, []);

  useEffect(() => {
    const ruta = window.location.pathname;
    if (RUTAS_EXCLUIDAS.some((r) => ruta.startsWith(r))) return;
    const temporada = esTemporadaNavidad();
    promoActiva.current = promoSinEngancheActiva();
    if (!temporada && !promoActiva.current) return;

    let vigente = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (temporada) {
      // El banner de inicio espera a que esto se cierre (lib/ventisca.ts).
      document.documentElement.dataset.bienvenida = "abierta";
      timers.push(
        setTimeout(() => {
          setConSaludo(true);
          setFase("saludo");
        }, 0)
      );
    }
    if (promoActiva.current) {
      // Solo flyer: se abre hasta que cargó, para no mostrar un recuadro vacío.
      let aTiempo = true;
      timers.push(setTimeout(() => (aTiempo = false), TIMEOUT_CARGA_MS));
      const img = new Image();
      img.onload = () => {
        if (!vigente) return;
        flyerListo.current = true;
        if (temporada || !aTiempo) return;
        // Un respiro para que la página pinte antes de oscurecerla.
        timers.push(
          setTimeout(() => {
            setConFlyer(true);
            setFase("revelar");
          }, 250)
        );
      };
      img.src = p.flyer;
    }
    return () => {
      vigente = false;
      timers.forEach(clearTimeout);
      delete document.documentElement.dataset.bienvenida;
    };
  }, [p.flyer]);

  // Línea de tiempo: saludo → ráfaga → flyer o tienda.
  useEffect(() => {
    if (fase === "saludo") {
      const t = setTimeout(revelar, VENTISCA.saludoMs);
      return () => clearTimeout(t);
    }
    if (fase === "revelar") {
      ventisca.current?.rafaga();
      if (conFlyer) return;
      const t = setTimeout(
        () => setFase("cerrado"),
        VENTISCA.rafagaMs + VENTISCA.desvaneceMs
      );
      return () => clearTimeout(t);
    }
    if (fase === "cerrando") {
      const t = setTimeout(() => setFase("cerrado"), FADE_MS);
      return () => clearTimeout(t);
    }
  }, [fase, conFlyer, revelar]);

  // Al cerrarse del todo, avisa al banner.
  useEffect(() => {
    if (fase !== "cerrado" || !conSaludo) return;
    if (document.documentElement.dataset.bienvenida !== "abierta") return;
    delete document.documentElement.dataset.bienvenida;
    window.dispatchEvent(new Event(FIN_BIENVENIDA));
  }, [fase, conSaludo]);

  // La ventisca lleva su propio reloj: no se reinicia en cada fase.
  useEffect(() => {
    if (!abierta || !conSaludo || !nieve || faseRef.current !== "saludo") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const v = animarVentisca(canvas);
    ventisca.current = v;
    return () => {
      v.detener();
      ventisca.current = null;
    };
  }, [abierta, conSaludo, nieve]);

  useEffect(() => {
    if (!bloquea) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [bloquea, cerrar]);

  if (!abierta) return null;

  const saludoFuera = fase !== "saludo";

  return (
    <div
      role="dialog"
      aria-modal={bloquea}
      aria-label={conSaludo ? "Market SAI te desea feliz Navidad" : `Promoción ${p.nombre}`}
      onClick={fase === "revelar" && conFlyer ? cerrar : undefined}
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center p-4",
        !bloquea && fase !== "cerrando" && "pointer-events-none",
        fase === "cerrando"
          ? "animate-out fade-out-0 fill-mode-forwards"
          : "animate-in fade-in-0"
      )}
      style={{ animationDuration: `${fase === "cerrando" ? FADE_MS : 500}ms` }}
    >
      {/* Oscurece la tienda detrás del flyer. Sin flyer se va con la ráfaga. */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity ease-out",
          saludoFuera && !conFlyer && "opacity-0"
        )}
        style={{ transitionDuration: `${VENTISCA.rafagaMs}ms` }}
      />

      {conSaludo && (
        <>
          {/* Fondo del saludo: el azul de la marca, de noche. */}
          <div
            aria-hidden
            className={cn(
              "absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,#1e40af_0%,#0b1a45_55%,#050b1f_100%)] transition-opacity ease-out",
              saludoFuera && "opacity-0"
            )}
            style={{ transitionDuration: `${VENTISCA.rafagaMs}ms` }}
          />
          <button
            type="button"
            aria-label="Continuar"
            onClick={revelar}
            className={cn(
              "absolute inset-0 flex items-center justify-center px-4 text-center",
              saludoFuera && "pointer-events-none"
            )}
          >
            <SaludoNavidad fuera={saludoFuera} grande />
          </button>
        </>
      )}

      {fase !== "saludo" && conFlyer && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "relative flex flex-col items-center gap-3 animate-in fade-in-0 fill-mode-both",
            conSaludo
              ? "delay-150 motion-safe:zoom-in-105 motion-safe:blur-in-lg"
              : "motion-safe:zoom-in-95"
          )}
          style={{ animationDuration: conSaludo ? "1000ms" : "450ms" }}
        >
          <div
            className="relative h-[min(66dvh,760px)] overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/15 navidad:ring-2 navidad:ring-plata/60"
            style={{ aspectRatio: p.flyerAspecto }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.flyer}
              alt={`Flyer ${p.nombre}: ${p.beneficio} ${p.fechas}`}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={cerrar}
              aria-label="Cerrar"
              className="absolute right-2 top-2 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition hover:bg-black/70"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <Link
              href="/sin-enganche"
              onClick={cerrar}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-blue-900 shadow-lg transition hover:bg-blue-50"
            >
              Ver artículos sin enganche
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={cerrar}
              className="rounded-full px-3 py-2 text-sm font-medium text-white/85 underline-offset-4 transition hover:text-white hover:underline"
            >
              Saltar e ir a la tienda
            </button>
          </div>
          <p className="max-w-sm text-center text-[11px] leading-snug text-white/60">
            {p.disclaimerCorto}
          </p>
        </div>
      )}

      {conSaludo && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useNieve, useTemporadaNavidad } from "@/lib/nieve";

type Copo = {
  x: number;
  y: number;
  /** Profundidad 0 (lejos) – 1 (cerca): tamaño, velocidad y opacidad. */
  z: number;
  r: number;
  vy: number;
  fase: number;
  frec: number;
  amp: number;
  rot: number;
  vrot: number;
  cristal: boolean;
};

type Destello = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 1 al nacer → 0 al desaparecer. */
  vida: number;
  dur: number;
  r: number;
  rot: number;
  vrot: number;
  cristal: boolean;
};

const MAX_DESTELLOS = 90;

type Sprites = {
  punto: HTMLCanvasElement;
  cristal: HTMLCanvasElement;
  brillo: HTMLCanvasElement;
};

// Los copos se pintan una vez en canvas chicos y luego solo se copian: es lo
// más barato por cuadro. En claro llevan un borde azul hielo para que se vean
// sobre el fondo blanco.
function crearSprites(oscuro: boolean): Sprites {
  const lienzo = (lado: number) => {
    const c = document.createElement("canvas");
    c.width = c.height = lado;
    return [c, c.getContext("2d")!] as const;
  };

  const [punto, p] = lienzo(32);
  const g = p.createRadialGradient(16, 16, 0, 16, 16, 16);
  if (oscuro) {
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.75)");
    g.addColorStop(1, "rgba(255,255,255,0)");
  } else {
    // Sólido azul hielo: con centro blanco parecían burbujas huecas.
    g.addColorStop(0, "rgba(178,208,240,1)");
    g.addColorStop(0.45, "rgba(160,196,236,0.8)");
    g.addColorStop(1, "rgba(160,196,236,0)");
  }
  p.fillStyle = g;
  p.fillRect(0, 0, 32, 32);

  // Cristal de seis brazos con ramitas.
  const [cristal, k] = lienzo(48);
  k.translate(24, 24);
  k.strokeStyle = oscuro ? "rgba(255,255,255,0.95)" : "rgba(112,164,218,0.95)";
  k.lineWidth = 2;
  k.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    k.save();
    k.rotate((i * Math.PI) / 3);
    k.beginPath();
    k.moveTo(0, 0);
    k.lineTo(0, -20);
    k.moveTo(0, -12);
    k.lineTo(-5, -17);
    k.moveTo(0, -12);
    k.lineTo(5, -17);
    k.moveTo(0, -6);
    k.lineTo(-3, -9);
    k.moveTo(0, -6);
    k.lineTo(3, -9);
    k.stroke();
    k.restore();
  }

  // Destello del cursor: estrella de cuatro puntas azul hielo.
  const [brillo, b] = lienzo(32);
  const gb = b.createRadialGradient(16, 16, 0, 16, 16, 12);
  gb.addColorStop(0, "rgba(255,255,255,1)");
  gb.addColorStop(0.4, oscuro ? "rgba(186,230,253,0.7)" : "rgba(56,170,240,0.55)");
  gb.addColorStop(1, "rgba(56,170,240,0)");
  b.fillStyle = gb;
  b.fillRect(0, 0, 32, 32);
  b.strokeStyle = oscuro ? "rgba(224,242,254,0.95)" : "rgba(30,140,215,0.9)";
  b.lineWidth = 1.5;
  b.lineCap = "round";
  b.beginPath();
  b.moveTo(16, 2);
  b.lineTo(16, 30);
  b.moveTo(2, 16);
  b.lineTo(30, 16);
  b.stroke();

  return { punto, cristal, brillo };
}

/**
 * Nieve con viento helado y destellos de hielo detrás del cursor, en
 * temporada navideña. Un solo canvas fijo encima de la página que no recibe
 * clics (debajo de los modales). Se detiene con la pestaña oculta y se apaga
 * con el copo del header (lib/nieve.ts).
 */
export function EfectosNavidad() {
  const temporada = useTemporadaNavidad();
  const nieve = useNieve();
  const ref = useRef<HTMLCanvasElement>(null);
  const activo = temporada && nieve;

  useEffect(() => {
    if (!activo) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    const copos: Copo[] = [];
    const destellos: Destello[] = [];
    let oscuro = document.documentElement.classList.contains("dark");
    let sprites = crearSprites(oscuro);

    function nuevoCopo(enCualquierAltura: boolean): Copo {
      const z = Math.random();
      const cristal = z > 0.8 && Math.random() < 0.55;
      return {
        x: Math.random() * w,
        y: enCualquierAltura ? Math.random() * h : -20 - Math.random() * 40,
        z,
        r: cristal ? 5 + z * 5 : 1.2 + z * 2.6,
        vy: 18 + z * 42 + Math.random() * 10,
        fase: Math.random() * Math.PI * 2,
        frec: 0.4 + Math.random() * 0.9,
        amp: 8 + Math.random() * 18,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.8,
        cristal,
      };
    }

    function ajustar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Más pantalla, más copos: ~25 en celular, ~80 en escritorio.
      const n = Math.round(Math.min(90, Math.max(24, (w * h) / 16000)));
      while (copos.length < n) copos.push(nuevoCopo(true));
      copos.length = n;
    }
    ajustar();

    // Viento: brisa que va y viene + ráfagas heladas cada 9–18 s.
    let proximaRafaga = performance.now() + 5000 + Math.random() * 5000;
    let rafagaInicio = -1;
    let rafagaFuerza = 0;
    function viento(t: number) {
      let v = 0.35 * Math.sin(t / 7000) + 0.15 * Math.sin(t / 2300 + 1);
      if (rafagaInicio < 0 && t >= proximaRafaga) {
        rafagaInicio = t;
        rafagaFuerza = (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random());
      }
      if (rafagaInicio >= 0) {
        const d = (t - rafagaInicio) / 4200;
        if (d >= 1) {
          rafagaInicio = -1;
          proximaRafaga = t + 9000 + Math.random() * 9000;
        } else {
          v += rafagaFuerza * Math.sin(Math.PI * d) ** 2;
        }
      }
      return v;
    }

    // Destellos de hielo: uno cada ~10 px que se mueve el mouse.
    let ultX = -1;
    let ultY = -1;
    function alMover(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const dx = e.clientX - ultX;
      const dy = e.clientY - ultY;
      if (ultX >= 0 && dx * dx + dy * dy < 100) return;
      ultX = e.clientX;
      ultY = e.clientY;
      if (destellos.length >= MAX_DESTELLOS) destellos.shift();
      const cristal = Math.random() < 0.35;
      destellos.push({
        x: e.clientX + (Math.random() - 0.5) * 6,
        y: e.clientY + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 30,
        vy: 10 + Math.random() * 35,
        vida: 1,
        dur: 0.6 + Math.random() * 0.5,
        r: cristal ? 4 + Math.random() * 3 : 3 + Math.random() * 3,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 4,
        cristal,
      });
    }

    function pintar(img: HTMLCanvasElement, x: number, y: number, lado: number, rot: number) {
      if (rot === 0) {
        ctx!.drawImage(img, x - lado / 2, y - lado / 2, lado, lado);
        return;
      }
      ctx!.save();
      ctx!.translate(x, y);
      ctx!.rotate(rot);
      ctx!.drawImage(img, -lado / 2, -lado / 2, lado, lado);
      ctx!.restore();
    }

    let raf = 0;
    let previo = performance.now();
    function cuadro(t: number) {
      const dt = Math.min(0.05, (t - previo) / 1000);
      previo = t;
      const o = document.documentElement.classList.contains("dark");
      if (o !== oscuro) {
        oscuro = o;
        sprites = crearSprites(o);
      }
      ctx!.clearRect(0, 0, w, h);

      const v = viento(t);
      for (const c of copos) {
        c.y += c.vy * dt;
        c.x += (v * (0.5 + c.z) * 45 + Math.cos((t / 1000) * c.frec + c.fase) * c.amp) * dt;
        c.rot += c.vrot * dt;
        if (c.y > h + 12) Object.assign(c, nuevoCopo(false));
        if (c.x > w + 20) c.x = -20;
        else if (c.x < -20) c.x = w + 20;
        ctx!.globalAlpha = 0.45 + c.z * 0.5;
        if (c.cristal) pintar(sprites.cristal, c.x, c.y, c.r * 2.2, c.rot);
        else pintar(sprites.punto, c.x, c.y, c.r * 4, 0);
      }

      for (let i = destellos.length - 1; i >= 0; i--) {
        const d = destellos[i];
        d.vida -= dt / d.dur;
        if (d.vida <= 0) {
          destellos.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.rot += d.vrot * dt;
        ctx!.globalAlpha = d.vida;
        const lado = d.r * (d.cristal ? 2.4 : 3) * (0.6 + 0.4 * d.vida);
        pintar(d.cristal ? sprites.cristal : sprites.brillo, d.x, d.y, lado, d.rot);
      }
      ctx!.globalAlpha = 1;
      raf = requestAnimationFrame(cuadro);
    }

    function arrancar() {
      cancelAnimationFrame(raf);
      previo = performance.now();
      raf = requestAnimationFrame(cuadro);
    }
    function alCambiarVisibilidad() {
      if (document.hidden) cancelAnimationFrame(raf);
      else arrancar();
    }

    arrancar();
    const conMouse = window.matchMedia("(pointer: fine)").matches;
    window.addEventListener("resize", ajustar);
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    if (conMouse) window.addEventListener("pointermove", alMover, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", ajustar);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      window.removeEventListener("pointermove", alMover);
    };
  }, [activo]);

  if (!activo) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

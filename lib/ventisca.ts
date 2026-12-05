// Ventisca navideña: nieve en ráfagas pintada en un canvas. La usan la
// bienvenida a pantalla completa (components/bienvenida-intro.tsx) y el flyer
// del banner de inicio (components/flyer-ventisca.tsx), con el mismo ritmo:
// saludo entre la ventisca → una ráfaga se lo lleva y revela lo de abajo → la
// nieve se calma.

export const VENTISCA = {
  saludoMs: 3000,
  rafagaMs: 1100,
  desvaneceMs: 1300,
} as const;

// Mientras la bienvenida tapa la tienda, el banner espera para no gastar su
// saludo detrás; al cerrarse avisa con este evento.
export const FIN_BIENVENIDA = "sai:bienvenida-fin";

export function bienvenidaAbierta(): boolean {
  return document.documentElement.dataset.bienvenida === "abierta";
}

export type Ventisca = {
  /** Suelta la ráfaga ahora; después la nieve se calma y se borra sola. */
  rafaga: () => void;
  detener: () => void;
};

type Copo = {
  x: number;
  y: number;
  vy: number;
  /** Factor de velocidad con el viento (profundidad). */
  f: number;
  largo: number;
  grosor: number;
  color: string;
};

/** Arranca la ventisca en `canvas`, del tamaño con que esté en pantalla. */
export function animarVentisca(canvas: HTMLCanvasElement): Ventisca {
  const ctx = canvas.getContext("2d");
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!ctx || !w || !h) return { rafaga() {}, detener() {} };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = "round";

  // Más área, más copos (~170 en el banner, tope en pantalla completa); en
  // pantallas anchas sopla más fuerte para que la crucen igual de rápido.
  const n = Math.round(Math.min(520, Math.max(120, (w * h) / 700)));
  const fuerza = Math.min(2.6, Math.max(1, w / 320));
  const copos: Copo[] = Array.from({ length: n }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vy: (40 + Math.random() * 80) * Math.sqrt(fuerza),
    f: 0.5 + Math.random() * 0.8,
    largo: 3 + Math.random() * 12,
    grosor: 0.8 + Math.random() * 1.6,
    color: `rgba(255,255,255,${(0.35 + Math.random() * 0.6).toFixed(2)})`,
  }));

  const { rafagaMs, desvaneceMs } = VENTISCA;
  const inicio = performance.now();
  let rafagaEn = -1;
  let previo = inicio;
  let raf = 0;

  function cuadro(ahora: number) {
    const dt = Math.min(0.05, (ahora - previo) / 1000);
    previo = ahora;
    const t = ahora - inicio;
    // Racheado mientras dura el saludo; la ráfaga lo triplica y se calma.
    let viento = (240 + 70 * Math.sin(t / 380)) * fuerza;
    let alfa = Math.min(1, t / 400);
    if (rafagaEn >= 0) {
      const tr = ahora - rafagaEn;
      if (tr > rafagaMs + desvaneceMs) {
        ctx!.clearRect(0, 0, w, h);
        return;
      }
      viento *= 1 + 1.8 * Math.sin((Math.PI / 2) * Math.min(1, tr / rafagaMs));
      if (tr > rafagaMs) alfa = Math.min(alfa, 1 - (tr - rafagaMs) / desvaneceMs);
    }

    ctx!.clearRect(0, 0, w, h);
    ctx!.globalAlpha = alfa;
    for (const c of copos) {
      const vx = viento * c.f;
      c.x += vx * dt;
      c.y += c.vy * dt;
      // Estela en la dirección del movimiento: más larga con más viento.
      const ex = (vx * c.largo) / 300;
      const ey = (c.vy * c.largo) / 300;
      if (c.x - ex > w) {
        c.x = -10;
        c.y = Math.random() * h;
      }
      if (c.y - ey > h) {
        c.y = -10;
        c.x = Math.random() * w;
      }
      ctx!.strokeStyle = c.color;
      ctx!.lineWidth = c.grosor;
      ctx!.beginPath();
      ctx!.moveTo(c.x, c.y);
      ctx!.lineTo(c.x - ex, c.y - ey);
      ctx!.stroke();
    }
    ctx!.globalAlpha = 1;
    raf = requestAnimationFrame(cuadro);
  }
  raf = requestAnimationFrame(cuadro);

  return {
    rafaga() {
      if (rafagaEn < 0) rafagaEn = performance.now();
    },
    detener() {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    },
  };
}

// Reloj de la tienda para lo que se prende y apaga solo por fecha (promos,
// temporada navideña).
//
// Solo en desarrollo se puede simular otra fecha para revisarlo en local, p. ej.
//   $env:NEXT_PUBLIC_PROMO_FECHA_SIMULADA="2026-12-15T12:00:00-06:00"; npm run dev
// Es NEXT_PUBLIC_ para que también la vea el navegador (bienvenida, nieve).
// En producción se ignora siempre.

export const FECHA_SIMULADA: string | undefined =
  process.env.NODE_ENV !== "production"
    ? process.env.NEXT_PUBLIC_PROMO_FECHA_SIMULADA || undefined
    : undefined;

export function ahoraReal(): Date {
  return FECHA_SIMULADA ? new Date(FECHA_SIMULADA) : new Date();
}

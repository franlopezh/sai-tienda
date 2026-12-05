// Temporada navideña: decoración de la tienda (colores, nieve, guirnalda,
// destellos de hielo en el cursor). Se prende y apaga sola por fecha.
//
// La decide el navegador con un script en línea al inicio del <body> (ver
// app/layout.tsx) que marca <html data-temporada="navidad"> antes de pintar:
// así no hay parpadeo y funciona igual en las páginas estáticas, que el
// servidor arma una sola vez en el deploy. Los estilos cuelgan de la variante
// `navidad:` de Tailwind (app/globals.css).

import { FECHA_SIMULADA } from "./reloj";

export const TEMPORADA_NAVIDAD = {
  inicio: new Date("2026-12-01T00:00:00-06:00"),
  // Exclusivo: la decoración cubre todo el 6 de enero (Día de Reyes).
  fin: new Date("2027-01-07T00:00:00-06:00"),
};

/** Código del script que marca la temporada en <html>. */
export function scriptTemporada(): string {
  const ahora = FECHA_SIMULADA
    ? `Date.parse(${JSON.stringify(FECHA_SIMULADA)})`
    : "Date.now()";
  const { inicio, fin } = TEMPORADA_NAVIDAD;
  return `(function(){try{var t=${ahora};if(t>=${inicio.getTime()}&&t<${fin.getTime()})document.documentElement.setAttribute("data-temporada","navidad")}catch(e){}})();`;
}

/** Solo en el navegador: si la tienda está en temporada navideña. */
export function esTemporadaNavidad(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.dataset.temporada === "navidad"
  );
}

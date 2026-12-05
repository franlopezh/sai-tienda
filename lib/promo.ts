// Promoción temporal de enganche $0: "Preventa Navideña" (diciembre 2026).
//
// Del 14 al 19 de diciembre toda la tienda, menos las motos, se vende sin
// enganche: el cliente financia el 100% del total en sus pagos. Desde que se
// publica y hasta el 13 la tienda la anuncia ("Muy pronto"); fuera de esas
// fechas todo vuelve solo al 10% de enganche — no hace falta deploy.
//
// Fechas en hora del centro de México (UTC-6; sin horario de verano desde 2022).
// Para otra promo basta con cambiar este objeto. La anterior fue "El Gran Fin"
// (4–10 nov 2026, con video); está en el historial de git.

import type { Segmento } from "./credito";
import { ahoraReal } from "./reloj";

export const PROMO_SIN_ENGANCHE = {
  nombre: "Preventa Navideña",
  // Desde cuándo se anuncia (banner, slide del carrusel). Ya pasó: se anuncia
  // en cuanto se publica.
  anuncio: new Date("2026-12-01T00:00:00-06:00"),
  inicio: new Date("2026-12-14T00:00:00-06:00"),
  // Exclusivo: la promo cubre todo el 19 de diciembre.
  fin: new Date("2026-12-20T00:00:00-06:00"),
  // Segmentos de precio de lib/credito.ts que entran (hoy: todos).
  segmentos: ["pequenos", "medianos", "grandes"] as Segmento[],
  // Lo que no entra, aunque su precio sí: por ahora las motos (decisión del
  // owner, 5 dic 2026). Los dos scooters y el patín eléctrico viven en la
  // categoría Motocicletas pero sí entran: no son motos y el flyer anuncia
  // "patines eléctricos". Para meter las motos, vaciar `categorias`.
  excluidos: {
    categorias: ["1cb5fd89-d1a2-4c2f-832d-83c26678cb6f"] as string[], // Motocicletas
    salvo: [
      "b50b4fe3-b612-44ee-bb38-11da98b915fc", // Electric Scooter (RIDERS N3)
      "77d6391f-08f5-41a4-b406-25cdec893312", // Scooter eléctrico IX3
      "f626db68-3910-4756-992d-8013347d48c4", // Patín eléctrico (WINMEX C8)
    ] as string[],
  },
  // Cómo se nombra el beneficio en los textos (igual que el flyer).
  beneficio: "$0 de enganche",
  // Etiqueta en tarjetas y carrusel, y su versión mínima (barra fija del celular).
  badge: "$0 de enganche",
  badgeCorto: "$0 eng.",
  emoji: "🎄",
  descripcionArticulos: "todos los artículos de la tienda (excepto motos)",
  fechas: "del 14 al 19 de diciembre",
  fechasCortas: "14 al 19 de dic",
  termina: "Termina el 19 de diciembre",
  // Textos legales armados con las condiciones del flyer y el aviso aprobado
  // de El Gran Fin. El completo va en el flujo de compra (ficha, solicitud,
  // /sin-enganche); el corto en banners (inicio, bienvenida).
  disclaimerTitulo: "Bases y condiciones de la promoción",
  disclaimer:
    'Promoción "Preventa Navideña" válida para solicitudes realizadas del 14 al 19 de diciembre de 2026. Vigencia al 24 de diciembre de 2026 o hasta agotar existencias. Oferta sujeta a la disponibilidad de inventario al momento de procesar la solicitud. Beneficio exclusivo para clientes Market SAI, sujeto a autorización de crédito con base en el historial de créditos y comportamiento de pago registrado con la empresa. Aplican restricciones y criterios internos de crédito. Precios, plazos y disponibilidad pueden cambiar sin previo aviso. Nos reservamos el derecho de modificar o cancelar los términos de esta promoción en cualquier momento sin previo aviso.',
  disclaimerCorto:
    "Del 14 al 19 de diciembre de 2026. Exclusivo para clientes Market SAI. Sujeto a autorización de crédito según el historial de créditos del cliente con la empresa. Precios, plazos y disponibilidad pueden cambiar sin previo aviso. Vigencia al 24 de diciembre de 2026 o hasta agotar existencias.",
  flyer: "/promo/preventa-navidena-flyer.jpg",
  // Proporción del flyer (ancho / alto) para reservar su espacio.
  flyerAspecto: 900 / 1600,
  // Esta promo no trae video: la bienvenida muestra el flyer.
  video: undefined as string | undefined,
  videoPoster: undefined as string | undefined,
};

export type FasePromo = "sin-anunciar" | "anuncio" | "activa" | "terminada";

export function getFasePromo(ahora: Date = ahoraReal()): FasePromo {
  const t = ahora.getTime();
  if (t < PROMO_SIN_ENGANCHE.anuncio.getTime()) return "sin-anunciar";
  if (t < PROMO_SIN_ENGANCHE.inicio.getTime()) return "anuncio";
  if (t < PROMO_SIN_ENGANCHE.fin.getTime()) return "activa";
  return "terminada";
}

/** Si el producto entra en la promo por lo que es (ver `excluidos`), sin ver
 * fechas ni precio. */
export function productoEnPromo(producto: {
  id: string;
  categoria_id: string;
}): boolean {
  const { categorias, salvo } = PROMO_SIN_ENGANCHE.excluidos;
  return (
    !categorias.includes(producto.categoria_id) || salvo.includes(producto.id)
  );
}

/** True mientras corre la promo (14–19 dic). Las páginas lo calculan en el
 * servidor y se lo pasan a los componentes cliente, para que server y browser
 * usen el mismo reloj al calcular los planes. */
export function promoSinEngancheActiva(ahora: Date = ahoraReal()): boolean {
  return getFasePromo(ahora) === "activa";
}

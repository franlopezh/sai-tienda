"use client";

import { useSyncExternalStore } from "react";
import { esTemporadaNavidad } from "./temporada";

// Interruptor de la nieve (y los destellos del cursor). Por defecto prendida,
// salvo que el sistema pida "reducir movimiento": ahí arranca apagada y el
// cliente la puede prender con el copo del header. La elección se recuerda en
// el navegador.

const CLAVE = "sai-nieve";
const EVENTO = "sai:nieve";

// Respaldo por si el navegador no deja usar localStorage (modo privado).
let enMemoria: boolean | null = null;

function leer(): boolean {
  if (enMemoria !== null) return enMemoria;
  try {
    const v = localStorage.getItem(CLAVE);
    if (v === "on") return true;
    if (v === "off") return false;
  } catch {}
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function setNieve(on: boolean) {
  enMemoria = on;
  try {
    localStorage.setItem(CLAVE, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new Event(EVENTO));
}

function suscribir(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  mq.addEventListener("change", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
    mq.removeEventListener("change", cb);
  };
}

/** Si la nieve está prendida. En el servidor (y al hidratar) es false. */
export function useNieve(): boolean {
  return useSyncExternalStore(suscribir, leer, () => false);
}

const sinSuscripcion = () => () => {};

/** Si la tienda está en temporada navideña (lo marca el script del layout). */
export function useTemporadaNavidad(): boolean {
  return useSyncExternalStore(sinSuscripcion, esTemporadaNavidad, () => false);
}

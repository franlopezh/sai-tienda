"use client";

import { Snowflake } from "lucide-react";
import { setNieve, useNieve } from "@/lib/nieve";
import { cn } from "@/lib/utils";

/**
 * Prende/apaga la nieve. Solo existe en temporada navideña (la clase
 * `navidad:` lo muestra). `fila` es la versión del menú del celular.
 */
export function NieveToggle({
  fila = false,
  className,
}: {
  fila?: boolean;
  className?: string;
}) {
  const nieve = useNieve();
  const etiqueta = nieve ? "Quitar la nieve" : "Poner nieve";

  if (fila) {
    return (
      <button
        type="button"
        onClick={() => setNieve(!nieve)}
        aria-pressed={nieve}
        className={cn(
          "hidden items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm transition-colors navidad:flex",
          className
        )}
      >
        <Snowflake className="h-4 w-4" />
        {nieve ? "Nieve: prendida" : "Nieve: apagada"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setNieve(!nieve)}
      aria-pressed={nieve}
      aria-label={etiqueta}
      title={etiqueta}
      className={cn(
        "hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background transition hover:bg-muted",
        className
      )}
    >
      <Snowflake
        className={cn(
          "h-4 w-4 transition-colors",
          nieve ? "text-sky-500 dark:text-sky-300" : "text-muted-foreground"
        )}
      />
    </button>
  );
}

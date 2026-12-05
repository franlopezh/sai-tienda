"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { SearchInput } from "@/components/search-input";
import { PulseLogo } from "@/components/pulse-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { NieveToggle } from "@/components/nieve-toggle";
import { GuirnaldaNavidad } from "@/components/guirnalda-navidad";
import { cn } from "@/lib/utils";

type Categoria = {
  id: string;
  slug: string;
  nombre: string;
};

type Props = {
  categorias: Categoria[];
  overlay?: boolean;
};

export function SiteHeaderClient({ categorias, overlay = false }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Buscador en celular: en el header no cabe, se despliega en su propia fila.
  const [buscarOpen, setBuscarOpen] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const handleScroll = () => setScrolled(window.scrollY > 80);
    handleScroll(); // estado inicial
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [overlay]);

  // Cerrar menú mobile al cambiar a desktop.
  useEffect(() => {
    const close = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
      if (window.innerWidth >= 768) setBuscarOpen(false);
    };
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  // Cuando estamos en overlay Y todavía arriba (sobre el carrusel azul oscuro):
  // - bg transparente
  // - texto blanco
  // Cuando overlay y ya scrolleamos (sobre contenido normal):
  // - bg sólido con backdrop
  // - texto adapta al tema (foreground/muted-foreground)
  const isFloatingOverHero = overlay && !scrolled;

  return (
    <header
      className={cn(
        "top-0 left-0 right-0 z-30 transition-colors duration-300",
        overlay ? "fixed" : "sticky",
        isFloatingOverHero
          ? "bg-transparent"
          : "border-b bg-background/90 backdrop-blur"
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:gap-4">
        {/* Hamburger button — solo mobile/tablet, antes del logo */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen((o) => !o);
            setBuscarOpen(false);
          }}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors lg:hidden",
            isFloatingOverHero
              ? "text-white hover:bg-white/10"
              : "text-foreground hover:bg-muted"
          )}
        >
          {menuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
        <Link href="/" className="shrink-0">
          <PulseLogo
            size={isFloatingOverHero ? "lg" : "md"}
            variant={isFloatingOverHero ? "light" : "default"}
          />
        </Link>
        <Suspense
          fallback={
            <div className="hidden min-w-40 md:flex flex-1 max-w-sm mx-6" />
          }
        >
          <SearchInput />
        </Suspense>
        {/* Desktop: dropdown "Categorías" en vez de N links inline — escala a
            cualquier número de categorías sin comerse el espacio del buscador */}
        <nav className="hidden shrink-0 items-center gap-5 text-sm lg:flex">
          <MenuPrimitive.Root>
            <MenuPrimitive.Trigger
              className={cn(
                "group flex cursor-pointer items-center gap-1 whitespace-nowrap transition-colors outline-none",
                isFloatingOverHero
                  ? "text-white/80 hover:text-white"
                  : "text-muted-foreground hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100"
              )}
            >
              Categorías
              <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-data-popup-open:rotate-180" />
            </MenuPrimitive.Trigger>
            <MenuPrimitive.Portal>
              <MenuPrimitive.Positioner
                side="bottom"
                align="start"
                sideOffset={10}
                className="isolate z-50"
              >
                <MenuPrimitive.Popup className="isolate z-50 min-w-56 origin-(--transform-origin) rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2">
                  {categorias.map((c) => (
                    <MenuPrimitive.LinkItem
                      key={c.id}
                      closeOnClick
                      render={<Link href={`/categoria/${c.slug}`} />}
                      className="block cursor-pointer rounded-lg px-3 py-2 text-sm outline-none transition-colors data-highlighted:bg-muted"
                    >
                      {c.nombre}
                    </MenuPrimitive.LinkItem>
                  ))}
                </MenuPrimitive.Popup>
              </MenuPrimitive.Positioner>
            </MenuPrimitive.Portal>
          </MenuPrimitive.Root>
          <Link
            href="/productos"
            className={cn(
              "font-medium transition-colors",
              isFloatingOverHero
                ? "text-white hover:text-blue-200"
                : "text-blue-700 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-200"
            )}
          >
            Todos
          </Link>
        </nav>
        <button
          type="button"
          onClick={() => {
            setBuscarOpen((o) => !o);
            setMenuOpen(false);
          }}
          aria-label={buscarOpen ? "Cerrar buscador" : "Buscar productos"}
          aria-expanded={buscarOpen}
          className={cn(
            "ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors md:hidden",
            isFloatingOverHero
              ? "text-white hover:bg-white/10"
              : "text-foreground hover:bg-muted"
          )}
        >
          {buscarOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
        </button>
        {/* Copo de la nieve: solo en temporada y en md+ (en el celular va
            dentro del menú, el header no tiene más espacio). */}
        <NieveToggle className="navidad:md:inline-flex" />
        <ThemeToggle />
      </div>

      {buscarOpen && (
        <div
          className={cn(
            "px-4 pb-3 md:hidden",
            isFloatingOverHero && "bg-blue-950/60 pt-3 backdrop-blur-lg"
          )}
        >
          <Suspense fallback={null}>
            <SearchInput
              autoFocus
              className="flex w-full"
              inputClassName="bg-background dark:bg-background"
              onBuscar={() => setBuscarOpen(false)}
            />
          </Suspense>
        </div>
      )}

      {/* Dropdown mobile con categorías — hereda el estilo del header
          (semitransparente azul sobre carrusel para garantizar contraste con
          imágenes variadas, sólido al scrollear) */}
      {menuOpen && (
        <div
          className={cn(
            "lg:hidden",
            isFloatingOverHero
              ? "bg-blue-950/60 backdrop-blur-lg"
              : "border-t bg-background/95 backdrop-blur"
          )}
        >
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {categorias.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.slug}`}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "rounded-md px-3 py-2.5 text-sm transition-colors",
                  isFloatingOverHero
                    ? "text-white/90 hover:bg-white/10 hover:text-white"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {c.nombre}
              </Link>
            ))}
            <Link
              href="/productos"
              onClick={() => setMenuOpen(false)}
              className={cn(
                "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isFloatingOverHero
                  ? "text-white hover:bg-white/10"
                  : "text-blue-700 hover:bg-muted dark:text-blue-400"
              )}
            >
              Todos
            </Link>
            <NieveToggle
              fila
              className={cn(
                "md:hidden",
                isFloatingOverHero
                  ? "text-white/90 hover:bg-white/10 hover:text-white"
                  : "text-foreground hover:bg-muted"
              )}
            />
          </nav>
        </div>
      )}

      {/* Temporada navideña: foquitos colgando bajo el header. */}
      <GuirnaldaNavidad className="absolute inset-x-0 top-full" />
    </header>
  );
}

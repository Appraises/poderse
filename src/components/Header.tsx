"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Category, SiteSettings } from "@/lib/types";

const emptySubscribe = () => () => {};

function formatToday() {
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function CurrentDate() {
  const today = useSyncExternalStore(emptySubscribe, formatToday, () => "");
  return <span suppressHydrationWarning>Aracaju, {today}</span>;
}

function socialLinks(social: SiteSettings["social"]) {
  return [
    { label: "WhatsApp", href: social.whatsapp },
    { label: "Instagram", href: social.instagram },
    { label: "X", href: social.x },
    { label: "YouTube", href: social.youtube },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));
}

function SearchForm({ className = "" }: { className?: string }) {
  return (
    <form action="/busca" method="get" role="search" className={className}>
      <label htmlFor="busca-header" className="sr-only">
        Buscar notícias
      </label>
      <div className="flex">
        <input
          id="busca-header"
          type="search"
          name="q"
          required
          placeholder="Buscar…"
          className="w-32 lg:w-40 border border-rule border-r-0 px-2.5 py-1 text-xs focus:outline-none focus:border-brand"
        />
        <button
          type="submit"
          aria-label="Buscar"
          className="bg-foreground hover:bg-brand text-white text-xs font-bold px-2.5 transition-colors"
        >
          ⌕
        </button>
      </div>
    </form>
  );
}

export default function Header({
  categories,
  settings,
}: {
  categories: Category[];
  settings: SiteSettings;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const socials = socialLinks(settings.social);

  return (
    <header>
      {/* Topbar */}
      <div className="bg-foreground text-white text-xs">
        <div className="mx-auto max-w-6xl px-4 min-h-8 py-1 flex items-center justify-between gap-4">
          <span className="sm:hidden">Aracaju</span>
          <span className="hidden sm:inline">
            <CurrentDate />
          </span>
          {socials.length > 0 && (
            <div className="hidden sm:flex items-center gap-4 whitespace-nowrap">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-red-300 transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Logo */}
      <div className="border-b border-rule">
        <div className="mx-auto max-w-6xl px-4 py-5 flex items-end justify-between">
          <Link href="/" className="select-none" aria-label="PoderSE — página inicial">
            {/* Marca prioritária do manual de identidade visual. */}
            <Image
              src="/brand/poderse-logo.svg"
              alt="PoderSE — Onde o poder vira notícia"
              width={260}
              height={55}
              priority
              className="h-11 w-auto sm:h-14"
            />
          </Link>
          {settings.tagline && (
            <p className="hidden sm:block text-sm text-muted italic">
              {settings.tagline}
            </p>
          )}
        </div>
      </div>

      {/* Menu de editorias */}
      <nav className="sticky top-0 z-40 bg-white border-b border-rule shadow-sm">
        <div className="mx-auto max-w-6xl px-4 flex items-center justify-between gap-3">
          <button
            className="md:hidden py-3 text-sm font-bold uppercase tracking-wide"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Abrir menu de editorias"
          >
            ☰ Editorias
          </button>
          <ul className="hidden md:flex items-center gap-5">
            <li>
              <Link
                href="/ultimas"
                className="block py-3 text-[13px] font-bold uppercase tracking-wide border-b-2 border-transparent hover:border-brand hover:text-brand transition-colors"
              >
                Últimas
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/editoria/${c.slug}`}
                  className="block py-3 text-[13px] font-bold uppercase tracking-wide border-b-2 border-transparent hover:border-brand hover:text-brand transition-colors"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <SearchForm className="hidden md:block" />
            <Link
              href="/#newsletter"
              className="hidden lg:inline-block bg-brand hover:bg-brand-dark text-white text-xs font-bold uppercase tracking-wide px-3 py-1.5 transition-colors"
            >
              Newsletter
            </Link>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-rule px-4 pb-3">
            <SearchForm className="pt-3" />
            <ul>
              <li>
                <Link
                  href="/ultimas"
                  className="block py-2.5 text-sm font-bold uppercase tracking-wide border-b border-rule hover:text-brand"
                  onClick={() => setMenuOpen(false)}
                >
                  Últimas
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/editoria/${c.slug}`}
                    className="block py-2.5 text-sm font-bold uppercase tracking-wide border-b border-rule last:border-0 hover:text-brand"
                    onClick={() => setMenuOpen(false)}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}

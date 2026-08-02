import Image from "next/image";
import Link from "next/link";
import type { Category, SiteSettings } from "@/lib/types";

export default function Footer({
  categories,
  settings,
}: {
  categories: Category[];
  settings: SiteSettings;
}) {
  return (
    <footer className="bg-foreground text-white mt-12">
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" aria-label="PoderSE — página inicial">
            {/* Versão monocromática branca, para fundo escuro. */}
            <Image
              src="/brand/poderse-logo-branco.png"
              alt="PoderSE — Onde o poder vira notícia"
              width={240}
              height={50}
              className="h-11 w-auto"
            />
          </Link>
          <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
            {settings.footerDescription}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">
            Editorias
          </h3>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/editoria/${c.slug}`}
                  className="hover:text-red-300"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">
            Institucional
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/sobre" className="hover:text-red-300">
                Quem somos
              </Link>
            </li>
            <li>
              <Link href="/politica-editorial" className="hover:text-red-300">
                Política editorial
              </Link>
            </li>
            <li>
              <Link href="/privacidade" className="hover:text-red-300">
                Política de privacidade
              </Link>
            </li>
            <li>
              <Link href="/anuncie" className="hover:text-red-300">
                Anuncie
              </Link>
            </li>
            <li>
              <Link href="/ultimas" className="hover:text-red-300">
                Últimas notícias
              </Link>
            </li>
            <li>
              <Link href="/arquivo" className="hover:text-red-300">
                Arquivo
              </Link>
            </li>
            <li>
              <a href="/feed.xml" className="hover:text-red-300">
                RSS
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">
            Contato
          </h3>
          <ul className="space-y-2 text-sm text-neutral-300">
            {settings.contact.redacaoEmail && (
              <li>{settings.contact.redacaoEmail}</li>
            )}
            {settings.contact.comercialEmail && (
              <li>{settings.contact.comercialEmail}</li>
            )}
            {settings.contact.address && <li>{settings.contact.address}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <div className="mx-auto max-w-6xl px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <span>© 2026 PoderSE. Todos os direitos reservados.</span>
          <span>
            Site de demonstração — pessoas, cargos e fatos citados são
            fictícios.
          </span>
        </div>
      </div>
    </footer>
  );
}

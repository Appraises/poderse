"use client";

import { useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export default function ShareButtons({ title }: { title: string }) {
  const url = useSyncExternalStore(
    emptySubscribe,
    () => window.location.href,
    () => ""
  );
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard indisponível (ex.: contexto não seguro) — ignora
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold uppercase tracking-widest text-muted mr-1">
        Compartilhe
      </span>
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="border border-rule px-3 py-1 text-xs font-bold hover:border-brand hover:text-brand transition-colors"
        >
          {link.label}
        </a>
      ))}
      <button
        onClick={copyLink}
        className="border border-rule px-3 py-1 text-xs font-bold hover:border-brand hover:text-brand transition-colors"
      >
        {copied ? "Copiado!" : "Copiar link"}
      </button>
    </div>
  );
}

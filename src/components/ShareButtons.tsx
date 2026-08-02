"use client";

import { useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

function shareUrl(url: string, source: string): string {
  if (!url) return "";
  try {
    const next = new URL(url);
    next.searchParams.set("utm_source", source);
    next.searchParams.set("utm_medium", "share");
    next.searchParams.set("utm_campaign", "article_share");
    return next.toString();
  } catch {
    return url;
  }
}

export default function ShareButtons({ title }: { title: string }) {
  const url = useSyncExternalStore(
    emptySubscribe,
    () => window.location.href,
    () => ""
  );
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const whatsappUrl = encodeURIComponent(shareUrl(url, "whatsapp"));
  const xUrl = encodeURIComponent(shareUrl(url, "x"));
  const facebookUrl = encodeURIComponent(shareUrl(url, "facebook"));

  const links = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${whatsappUrl || encodedUrl}`,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${xUrl || encodedUrl}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${facebookUrl || encodedUrl}`,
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

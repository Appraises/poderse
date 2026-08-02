/* eslint-disable @next/next/no-img-element */
// Marca prioritária exibida no login e no topo do painel. Usa <img> em vez de
// next/image porque o admin do Payload renderiza fora do pipeline de imagens.
export default function Logo() {
  return (
    <img
      src="/brand/poderse-logo.svg"
      alt="PoderSE — Onde o poder vira notícia"
      style={{ height: 64, maxWidth: "100%", width: "auto" }}
    />
  );
}

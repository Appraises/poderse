// Logotipo "Poder SE" exibido no login e no topo do painel, igual ao do site.
export default function Logo() {
  return (
    <div
      style={{
        alignItems: "baseline",
        display: "inline-flex",
        gap: 4,
        maxWidth: "100%",
        minWidth: 0,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          color: "var(--theme-text, #111)",
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 44,
          fontWeight: 900,
          letterSpacing: 0,
        }}
      >
        Poder
      </span>
      <span
        style={{
          background: "#c4170c",
          color: "#fff",
          display: "inline-flex",
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 44,
          fontWeight: 900,
          lineHeight: 1.05,
          padding: "0 10px 2px",
        }}
      >
        SE
      </span>
    </div>
  );
}

interface Props {
  format?: "leaderboard" | "rectangle";
}

export default function AdSlot({ format = "leaderboard" }: Props) {
  const size = format === "leaderboard" ? "h-24 sm:h-28" : "h-64";
  return (
    <div
      className={`${size} border border-dashed border-rule bg-neutral-50 flex flex-col items-center justify-center gap-1`}
      role="complementary"
      aria-label="Espaço publicitário"
    >
      <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
        Publicidade
      </span>
      <span className="text-xs text-neutral-300">
        {format === "leaderboard" ? "970 × 90" : "300 × 250"}
      </span>
    </div>
  );
}

import Link from "next/link";
import type { TickerItem } from "@/lib/types";

export default function NewsTicker({ items }: { items: TickerItem[] }) {
  if (items.length === 0) return null;
  const repeated = [...items, ...items];

  return (
    <div className="bg-brand text-white overflow-hidden">
      <div className="mx-auto max-w-6xl flex items-stretch">
        <span className="shrink-0 bg-brand-dark px-4 py-2 text-xs font-black uppercase tracking-widest flex items-center">
          Últimas
        </span>
        <div className="relative flex-1 overflow-hidden">
          <ul className="animate-ticker flex w-max items-center gap-8 px-6 py-2 text-sm whitespace-nowrap">
            {repeated.map((item, i) => (
              <li key={`${item.href}-${i}`} className="flex items-center gap-8">
                <Link
                  href={item.href}
                  className="hover:underline underline-offset-2"
                >
                  {item.title}
                </Link>
                <span aria-hidden className="text-red-300">
                  •
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

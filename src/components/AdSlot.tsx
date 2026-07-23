import Image from "next/image";
import AdTracker from "@/components/AdTracker";
import { getActiveAd } from "@/lib/content";

interface Props {
  slot: string;
  format?: "leaderboard" | "rectangle";
}

export default async function AdSlot({ slot, format = "leaderboard" }: Props) {
  const ad = await getActiveAd(slot);
  const size = format === "leaderboard" ? "min-h-24 sm:min-h-28" : "min-h-64";

  if (!ad) {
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

  if (ad.provider === "google") {
    return (
      <div
        className={`${size} border border-dashed border-rule bg-neutral-50 flex items-center justify-center px-4 text-center`}
        role="complementary"
        aria-label={`Publicidade: ${ad.title}`}
      >
        <span className="text-xs text-muted">
          Slot reservado para Google Ads: {ad.googleAdUnit || slot}
        </span>
      </div>
    );
  }

  const image = ad.mobileImage ?? ad.image;
  if (!image?.src) return null;

  return (
    <div role="complementary" aria-label={`Publicidade: ${ad.advertiser}`}>
      <AdTracker campaignId={String(ad.id)} slot={slot} />
      <a
        href={`/ads/click/${ad.id}?slot=${encodeURIComponent(slot)}`}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="block border border-rule bg-neutral-50"
      >
        <span className="sr-only">Publicidade: {ad.title}</span>
        <span className="block px-2 pt-1 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
          Publicidade
        </span>
        <span
          className={`relative block ${
            format === "leaderboard" ? "aspect-[8/1]" : "aspect-[6/5]"
          }`}
        >
          <Image
            src={image.src}
            alt={image.alt || ad.title}
            fill
            sizes={format === "leaderboard" ? "970px" : "300px"}
            className="object-cover"
          />
        </span>
      </a>
    </div>
  );
}

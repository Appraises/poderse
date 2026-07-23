"use client";

import { useEffect } from "react";

export default function AdTracker({
  campaignId,
  slot,
}: {
  campaignId: string;
  slot: string;
}) {
  useEffect(() => {
    const key = `ad:${campaignId}:${slot}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void fetch("/ads/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ campaignId, slot, event: "impression" }),
      keepalive: true,
    });
  }, [campaignId, slot]);

  return null;
}

"use client";

import {useEffect, useState} from "react";
import {availabilityLabel, releaseDateLabel} from "@/lib/upcoming";

function remaining(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  const days = Math.floor(minutes / 1_440);
  const hours = Math.floor((minutes % 1_440) / 60);
  const rest = minutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${rest}m`;
  return `${rest}m`;
}

/** Availability text for a curated upcoming release, with a live countdown
 * once the browser knows the current time. */
export function UpcomingAvailability({availableAt, note}: {availableAt?: string | null; note?: string}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const date = releaseDateLabel(availableAt);
  if (!date) return <>{availabilityLabel(null, note)}</>;
  const target = Date.parse(availableAt ?? "");
  const future = now !== null && target > now;
  return <time dateTime={new Date(target).toISOString()}>
    {date}{future ? ` — in ${remaining(target - now)}` : ""}
  </time>;
}

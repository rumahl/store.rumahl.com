"use client";

import {useEffect, useState} from "react";
import {availabilityLabel} from "@/lib/upcoming";

function remaining(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  const days = Math.floor(minutes / 1_440);
  const hours = Math.floor((minutes % 1_440) / 60);
  const rest = minutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${rest}m`;
  return `${rest}m`;
}

/** Disabled install action for a curated upcoming release. */
export function UpcomingReleaseButton({availableAt, note}: {availableAt?: string | null; note?: string}) {
  const target = availableAt ? Date.parse(availableAt) : NaN;
  // Keep the server render and the first client render identical; the
  // countdown starts after mount.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const known = Number.isFinite(target);
  const date = known ? new Date(target) : null;
  const future = date !== null && now !== null && target > now;
  const detail = !known
    ? availabilityLabel(null, note)
    : now === null
      ? availabilityLabel(availableAt, note)
      : future
        ? `Available in ${remaining(target - now)}`
        : "Release date reached — package pending";
  return <div className="store-upcoming-action">
    <button type="button" className="rwds-button" data-variant="secondary" disabled aria-disabled="true">Get it on rumahl OS</button>
    <p className="store-upcoming-action__meta">
      {date ? <time dateTime={date.toISOString()}>{availabilityLabel(availableAt, note).replace(/^Planned for /, "")}</time> : null}
      {date ? <span aria-hidden="true"> · </span> : null}
      {detail}
    </p>
  </div>;
}

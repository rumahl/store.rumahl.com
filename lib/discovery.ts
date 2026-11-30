import type {StoreApp} from "./types";

const calendarDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dailyDiscovery(apps: readonly StoreApp[], date = new Date()) {
  const parts = calendarDay.formatToParts(date);
  const value = (type: "year" | "month" | "day") => Number(parts.find((part) => part.type === type)?.value);
  const day = Date.UTC(value("year"), value("month") - 1, value("day")) / 86_400_000;
  const offset = apps.length ? ((day % apps.length) + apps.length) % apps.length : 0;
  return {
    layout: day % 2 === 0 ? "feature" as const : "mosaic" as const,
    apps: [...apps.slice(offset), ...apps.slice(0, offset)],
  };
}

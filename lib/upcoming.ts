/**
 * Upcoming-release copy. These listings are curated and do not have a package
 * yet; the store must never imply that they are installable.
 */
const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function releaseDateLabel(availableAt?: string | null): string | null {
  if (!availableAt) return null;
  const timestamp = Date.parse(availableAt);
  return Number.isFinite(timestamp) ? dateFormat.format(new Date(timestamp)) : null;
}

export function availabilityLabel(availableAt?: string | null, note?: string): string {
  const date = releaseDateLabel(availableAt);
  if (date) return `Planned for ${date}`;
  return note?.trim() || "Release date to be announced";
}

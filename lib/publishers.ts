/** Stable URL slug for a publisher identity. */
export function publisherSlug(value: string): string {
  const slug = value
    .trim()
    .toLocaleLowerCase("en")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "publisher";
}

export function publisherHref(value: string): string {
  return `/publishers/${encodeURIComponent(publisherSlug(value))}`;
}

/** Prefer the stable publisher ID; fall back for older catalogs and showcase entries. */
export function publisherKey(app: {publisherId?: string; publisher?: string}): string {
  return (app.publisherId || app.publisher || "").trim();
}

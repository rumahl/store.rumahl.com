export const DEFAULT_OS_ORIGIN = "https://rumahl.local";
export const OS_ORIGIN_STORAGE_KEY = "rumahl.store.osOrigin";
export const OS_ORIGIN_EVENT = "rumahl:os-origin";

export function normalizeOsOrigin(value: string): string | null {
  let raw = value.trim();
  if (!raw || /\s/.test(raw)) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = `https://${raw}`;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!url.hostname || url.hostname.includes("%") || url.username || url.password || url.hash) return null;
  return url.origin;
}

export function readOsOrigin(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(OS_ORIGIN_STORAGE_KEY);
    return stored ? normalizeOsOrigin(stored) : null;
  } catch {
    return null;
  }
}

export function writeOsOrigin(origin: string): string | null {
  const normalized = normalizeOsOrigin(origin);
  if (!normalized) return null;
  try { localStorage.setItem(OS_ORIGIN_STORAGE_KEY, normalized); } catch { /* private mode */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OS_ORIGIN_EVENT));
  return normalized;
}

export function clearOsOrigin(): void {
  try { localStorage.removeItem(OS_ORIGIN_STORAGE_KEY); } catch { /* private mode */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OS_ORIGIN_EVENT));
}

export function osHost(origin: string): string {
  try { return new URL(origin).host; } catch { return origin; }
}

export function osStoreUrl(origin: string, appId?: string, version?: string): string {
  const query = new URLSearchParams();
  if (appId) query.set("app", appId);
  if (version) query.set("version", version);
  const suffix = query.toString();
  return `${origin}/app/store${suffix ? `?${suffix}` : ""}`;
}

/** Apps open in the OS Store; themes open in the OS theme manager. */
export function osInstallUrl(origin: string, options: {appId?: string; themeId?: string; version?: string} = {}): string {
  if (options.themeId) return `${origin}/settings/display/themes`;
  return osStoreUrl(origin, options.appId, options.version);
}

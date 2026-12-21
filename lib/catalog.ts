import {createHash} from "node:crypto";
import {promises as fs} from "node:fs";
import path from "node:path";
import type {Catalog, Editorial, EditorialCollection, EditorialFeature, EditorialHero, StoreApp, StoreAppAdvisory, StoreAppLine, StoreAppRelease, StoreAppService, StoreAppServiceProvider, StoreTheme} from "./types";

const DEFAULT_CATALOG_URL = "https://raw.githubusercontent.com/rumahl/apps/main/store.json";
const MAX_CATALOG_BYTES = 4 * 1024 * 1024;
const MAX_APPS = 512;
const MAX_THEMES = 256;
const APP_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/;

export class CatalogUnavailableError extends Error {
  constructor(message = "The public catalog is unavailable.") {
    super(message);
    this.name = "CatalogUnavailableError";
  }
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new CatalogUnavailableError("Catalog contains an invalid entry.");
  }
  return value as Record<string, unknown>;
}

function text(value: unknown, maximum: number, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maximum);
}

function requiredText(value: unknown, maximum: number): string {
  const result = text(value, maximum);
  if (!result) throw new CatalogUnavailableError("Catalog contains an incomplete entry.");
  return result;
}

function stringList(value: unknown, maximumItems: number, maximumLength: number): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const item of value.slice(0, maximumItems)) {
    const normalized = text(item, maximumLength);
    if (normalized && !result.includes(normalized)) result.push(normalized);
  }
  return result;
}

function optionalStringList(value: unknown, maximumLength: number) {
  const entries = stringList(value, 24, maximumLength);
  return entries.length ? entries : undefined;
}

function integerOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function ratingOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 5
    ? Math.round(value * 10) / 10
    : null;
}

function mediaUrl(value: unknown, base: string): string | null {
  const raw = text(value, 2048);
  if (!raw) return null;
  if (raw.startsWith("/demo/")) return raw;
  let url: URL;
  try {
    url = new URL(raw, base);
  } catch {
    return null;
  }
  if (
    url.protocol !== "https:" ||
    url.hostname !== "raw.githubusercontent.com" ||
    !url.pathname.startsWith("/rumahl/apps/") ||
    url.username ||
    url.password ||
    url.hash
  ) return null;
  return `/media?url=${encodeURIComponent(url.href)}`;
}

function externalUrl(value: unknown, base: string): string | null {
  const raw = text(value, 2048);
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw, base);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.hash) return null;
  return url.href;
}

function packageUrl(value: unknown, base: string): string {
  const raw = requiredText(value, 2048);
  // Demo fixtures ship their package next to the preview assets.
  if (raw.startsWith("/demo/")) return raw;
  let url: URL;
  try {
    url = new URL(raw, base);
  } catch {
    throw new CatalogUnavailableError("Catalog contains an invalid package URL.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.hash) {
    throw new CatalogUnavailableError("Catalog contains an invalid package URL.");
  }
  return url.href;
}

type SecuritySeverity = NonNullable<StoreAppRelease["security"]>["severity"];
const SECURITY_SEVERITIES: ReadonlySet<string> = new Set(["critical", "high", "medium", "low"]);

function normalizeSecurity(value: unknown): StoreAppRelease["security"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  const advisory = text(record.advisory, 128);
  const severity = text(record.severity, 16).toLowerCase();
  const summary = text(record.summary, 500);
  if (!advisory && !summary && !SECURITY_SEVERITIES.has(severity)) return undefined;
  return {
    ...(advisory ? {advisory} : {}),
    ...(SECURITY_SEVERITIES.has(severity) ? {severity: severity as SecuritySeverity} : {}),
    ...(summary ? {summary} : {}),
  };
}

const ADVISORY_SEVERITIES: ReadonlySet<string> = new Set(["critical", "high", "medium", "low"]);

function normalizeAdvisories(value: unknown, base: string): StoreAppAdvisory[] {
  if (!Array.isArray(value)) return [];
  const advisories: StoreAppAdvisory[] = [];
  const seen = new Set<string>();
  for (const item of value.slice(0, 128)) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    const id = text(record.id, 128);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const severity = text(record.severity, 16).toLowerCase();
    const summary = text(record.summary, 500);
    const fixed = text(record.fixed, 64);
    let url: string | undefined;
    try {
      url = record.url === undefined ? undefined : packageUrl(record.url, base);
    } catch {
      // Ignore a malformed advisory link.
    }
    advisories.push({
      id,
      ...(ADVISORY_SEVERITIES.has(severity) ? {severity: severity as StoreAppAdvisory["severity"]} : {}),
      ...(summary ? {summary} : {}),
      ...(url ? {url} : {}),
      ...(fixed ? {fixed} : {}),
    });
  }
  return advisories;
}

function normalizeVersionHistory(value: unknown, base: string): StoreAppRelease[] {
  if (!Array.isArray(value)) return [];
  const releases: StoreAppRelease[] = [];
  const seen = new Set<string>();
  for (const item of value.slice(0, 256)) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const entry = item as Record<string, unknown>;
    const version = text(entry.version, 128);
    if (!version || seen.has(version)) continue;
    seen.add(version);
    const date = text(entry.publishedAt, 32);
    const timestamp = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date) : NaN;
    const publishedAt = Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date ? date : undefined;
    let releasePackageUrl: string | undefined;
    try {
      releasePackageUrl = packageUrl(entry.packageUrl, base);
    } catch {
      // Old catalog entries may not carry per-version package URLs. The
      // current package remains available as a fallback.
    }
    let releaseNotesUrl: string | undefined;
    try {
      releaseNotesUrl = entry.releaseNotesUrl === undefined ? undefined : packageUrl(entry.releaseNotesUrl, base);
    } catch {
      // A malformed notes URL must not make the whole catalog unavailable.
    }
    const security = normalizeSecurity(entry.security);
    const advisories = normalizeAdvisories(entry.advisories, base);
    const vulnerable = entry.vulnerable === true || advisories.length > 0;
    const line = text(entry.line, 64);
    const channel = text(entry.channel, 32);
    releases.push({
      version,
      releaseNotes: text(entry.releaseNotes, 6000),
      ...(publishedAt ? {publishedAt} : {}),
      ...(releasePackageUrl ? {packageUrl: releasePackageUrl} : {}),
      ...(releaseNotesUrl ? {releaseNotesUrl} : {}),
      ...(entry.signed === true || entry.signed === false ? {signed: entry.signed} : {}),
      ...(security ? {security} : {}),
      ...(vulnerable ? {vulnerable: true} : {}),
      ...(advisories.length ? {advisories} : {}),
      ...(line ? {line} : {}),
      ...(channel ? {channel} : {}),
    });
  }
  return releases;
}

const LINE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const CHANNEL_ID = /^[a-z][a-z0-9-]{0,31}$/;
const LINE_STATUSES: ReadonlySet<string> = new Set(["active", "lts", "deprecated", "eol"]);

function normalizeReleaseLines(value: unknown, base: string): StoreAppLine[] {
  if (!Array.isArray(value)) return [];
  const lines: StoreAppLine[] = [];
  const seen = new Set<string>();
  for (const item of value.slice(0, 16)) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const entry = item as Record<string, unknown>;
    const id = text(entry.id, 64);
    const version = text(entry.version, 128);
    const channel = text(entry.channel, 32) || "stable";
    if (!LINE_ID.test(id) || !CHANNEL_ID.test(channel) || !version) continue;
    const key = `${id}:${channel}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const status = text(entry.status, 16).toLowerCase();
    let linePackageUrl: string | undefined;
    try {
      linePackageUrl = packageUrl(entry.packageUrl, base);
    } catch {
      // Older catalog entries may omit the per-line package URL.
    }
    const date = text(entry.publishedAt, 32);
    const timestamp = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date) : NaN;
    const publishedAt = Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date ? date : undefined;
    const until = text(entry.until, 10);
    const security = normalizeSecurity(entry.security);
    lines.push({
      id,
      label: text(entry.label, 64) || id,
      channel,
      version,
      status: LINE_STATUSES.has(status) ? status as StoreAppLine["status"] : "active",
      ...(entry.maintained === true || entry.maintained === false ? {maintained: entry.maintained} : {}),
      ...(entry.recommended === true ? {recommended: true} : {}),
      ...(/^\d{4}-\d{2}-\d{2}$/.test(until) ? {until} : {}),
      ...(publishedAt ? {publishedAt} : {}),
      ...(linePackageUrl ? {packageUrl: linePackageUrl} : {}),
      ...(security ? {security} : {}),
    });
  }
  return lines;
}

const SERVICE_ID = /^[a-z][a-z0-9-]{0,62}$/;
const SERVICE_ENV_NAME = /^[A-Za-z_][A-Za-z0-9_]{0,127}$/;

function normalizeSharingEnv(value: unknown): StoreAppService["sharingEnv"] | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  const result: NonNullable<StoreAppService["sharingEnv"]> = {};
  for (const key of ["host", "port", "database", "user", "password"] as const) {
    const name = text(record[key], 128);
    if (name && SERVICE_ENV_NAME.test(name)) result[key] = name;
  }
  return Object.keys(result).length ? result : undefined;
}

function normalizeServices(value: unknown): StoreAppService[] {
  if (!Array.isArray(value)) return [];
  const services: StoreAppService[] = [];
  const seen = new Set<string>();
  for (const item of value.slice(0, 8)) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    const id = text(record.id, 64);
    const image = text(record.image, 512);
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(id) || seen.has(id)) continue;
    if (!image || !/^[A-Za-z0-9][A-Za-z0-9._/:@-]*$/.test(image)) continue;
    const kind = text(record.kind, 64);
    const shareable = record.shareable === true ? true : record.shareable === false ? false : undefined;
    const sharingEnv = normalizeSharingEnv(record.sharingEnv);
    const minVersion = text(record.minVersion, 64);
    const fixedVersion = text(record.fixedVersion, 64);
    const VERSION = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
    const dependsOn = stringList(record.dependsOn, 8, 64).filter((dependency) => dependency !== id && !seen.has(dependency));
    services.push({
      id,
      image,
      ...(kind && SERVICE_ID.test(kind) ? {kind} : {}),
      ...(shareable !== undefined ? {shareable} : {}),
      ...(sharingEnv ? {sharingEnv} : {}),
      ...(minVersion && !fixedVersion && VERSION.test(minVersion) ? {minVersion} : {}),
      ...(fixedVersion && VERSION.test(fixedVersion) ? {fixedVersion} : {}),
      ...(dependsOn.length ? {dependsOn} : {}),
    });
    seen.add(id);
  }
  return services;
}

function normalizeServiceProvider(value: unknown): StoreAppServiceProvider | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const kind = text(record.kind, 64);
  const isolation = record.isolation;
  if (!kind || !SERVICE_ID.test(kind)) return null;
  if (isolation !== "database" && isolation !== "keyspace") return null;
  return {kind, isolation};
}

function normalizeApp(value: unknown, base: string): StoreApp {
  const app = record(value);
  const id = requiredText(app.id, 255);
  if (!APP_ID.test(id)) throw new CatalogUnavailableError("Catalog contains an invalid app id.");
  const versionHistory = normalizeVersionHistory(app.versionHistory, base);
  const releaseLines = normalizeReleaseLines(app.releaseLines, base);
  const services = normalizeServices(app.services);
  const service = normalizeServiceProvider(app.service);
  return {
    id,
    title: requiredText(app.title, 256),
    version: requiredText(app.version, 128),
    summary: text(app.summary, 600),
    description: text(app.description, 12000),
    releaseNotes: text(app.releaseNotes, 6000),
    ...(versionHistory.length ? {versionHistory} : {}),
    ...(releaseLines.length ? {releaseLines} : {}),
    publisher: text(app.publisher, 256),
    developer: text(app.developer, 256),
    developerGithub: text(app.developerGithub, 64),
    developerOrg: text(app.developerOrg, 64),
    developerVerified: app.developerVerified && typeof app.developerVerified === "object"
      ? {
          user: text((app.developerVerified as Record<string, unknown>).user, 64),
          org: text((app.developerVerified as Record<string, unknown>).org, 64) || null,
          method: text((app.developerVerified as Record<string, unknown>).method, 32),
          checkedAt: text((app.developerVerified as Record<string, unknown>).checkedAt, 32),
        }
      : null,
    publisherId: text(app.publisherId, 256),
    signed: app.signed === true,
    submittedBy: text(app.submittedBy, 256) || "rumahl",
    packageUrl: packageUrl(app.packageUrl, base),
    sourceUrl: externalUrl(app.sourceUrl, base),
    categories: stringList(app.categories, 6, 48),
    searchTags: optionalStringList(app.searchTags, 48),
    iconUrl: mediaUrl(app.iconUrl, base),
    screenshots: Array.isArray(app.screenshots)
      ? app.screenshots.slice(0, 6).map((entry) => mediaUrl(entry, base)).filter((entry): entry is string => entry !== null)
      : [],
    ...(app.screenshotAspect === "portrait" ? {screenshotAspect: "portrait" as const} : {}),
    rating: ratingOrNull(app.rating),
    downloads: integerOrNull(app.downloads),
    featured: app.featured === true,
    permissions: stringList(app.permissions, 16, 256),
    systemRequirements: optionalStringList(typeof app.systemRequirements === "string" ? [app.systemRequirements] : app.systemRequirements, 1000),
    supportedArchitectures: optionalStringList(app.supportedArchitectures, 64),
    dependencies: optionalStringList(app.dependencies, 256),
    license: text(app.license, 256) || undefined,
    integrations: optionalStringList(app.integrations, 256),
    fullAccess: app.fullAccess === true,
    ...(app.system === "app" || app.system === "service" ? {system: app.system} : {}),
    runtime: text(app.runtime, 32, "web"),
    lifecycle: text(app.lifecycle, 32, "on-demand"),
    ...(services.length ? {services} : {}),
    ...(service ? {service} : {}),
    showcase: app.showcase === true,
    availableAt: text(app.availableAt, 40) || null,
    ...(text(app.availabilityNote, 160) ? {availabilityNote: text(app.availabilityNote, 160)} : {}),
    ...(text(app.curatedBy, 64) ? {curatedBy: text(app.curatedBy, 64)} : {}),
    ...detailFields(app),
  };
}

function detailFields(app: Record<string, unknown>): Pick<StoreApp, "detailPath" | "detailUrl" | "detailSha256" | "detailBytes"> {
  const detailPath = typeof app.detailPath === "string" && /^catalog\/apps\/[A-Za-z0-9._-]+\/[0-9a-f]{64}\.json$/.test(app.detailPath)
    ? app.detailPath
    : undefined;
  const detailUrl = typeof app.detailUrl === "string" && /^https:\/\//.test(app.detailUrl) ? app.detailUrl : undefined;
  const detailSha256 = typeof app.detailSha256 === "string" && /^[0-9a-f]{64}$/.test(app.detailSha256)
    ? app.detailSha256
    : undefined;
  const detailBytes = typeof app.detailBytes === "number" && Number.isSafeInteger(app.detailBytes) && app.detailBytes > 0
    ? app.detailBytes
    : undefined;
  return {
    ...(detailPath ? {detailPath} : {}),
    ...(detailUrl ? {detailUrl} : {}),
    ...(detailSha256 ? {detailSha256} : {}),
    ...(detailBytes ? {detailBytes} : {}),
  };
}

/** Parses and validates the full detail file for one app. */
export function parseAppDetail(value: unknown, base: string, expectedId: string): StoreApp {
  const app = normalizeApp(value, base);
  if (app.id !== expectedId) throw new CatalogUnavailableError("Catalog detail does not match the app.");
  return app;
}

function normalizeTheme(value: unknown, base: string): StoreTheme {
  const theme = record(value);
  const id = requiredText(theme.id, 255);
  if (!APP_ID.test(id)) throw new CatalogUnavailableError("Catalog contains an invalid theme id.");
  return {
    id,
    title: requiredText(theme.title, 256),
    version: requiredText(theme.version, 128),
    summary: text(theme.summary, 600),
    description: text(theme.description, 12000),
    author: text(theme.author, 256),
    packageUrl: packageUrl(theme.packageUrl, base),
    categories: stringList(theme.categories, 6, 48),
    modes: stringList(theme.modes, 4, 16),
    iconUrl: mediaUrl(theme.iconUrl, base),
    screenshots: Array.isArray(theme.screenshots)
      ? theme.screenshots.slice(0, 6).map((entry) => mediaUrl(entry, base)).filter((entry): entry is string => entry !== null)
      : [],
    featured: theme.featured === true,
  };
}


function normalizeHero(value: unknown, base: string): EditorialHero | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const hero = value as Record<string, unknown>;
  const title = text(hero.title, 120);
  const summary = text(hero.summary, 600);
  if (!title || !summary) return null;
  return {
    eyebrow: text(hero.eyebrow, 48) || "Featured",
    title,
    summary,
    cta: text(hero.cta, 64) || "Explore the collection",
    target: text(hero.target, 48) || "featured",
    image: mediaUrl(hero.image, base),
  };
}

function normalizeCollection(value: unknown, base: string): EditorialCollection | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const collection = value as Record<string, unknown>;
  const id = text(collection.id, 64);
  const title = text(collection.title, 120);
  const summary = text(collection.summary, 600);
  const category = text(collection.category, 48);
  if (!id || !title || !summary || !category) return null;
  return {id, title, summary, category, image: mediaUrl(collection.image, base)};
}

function normalizeFeature(value: unknown, base: string, known: ReadonlySet<string>): EditorialFeature | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const title = text(raw.title, 120);
  const summary = text(raw.summary, 600);
  if (!title || !summary) return undefined;
  return {
    eyebrow: text(raw.eyebrow, 48) || "Your private cloud",
    title,
    summary,
    cta: text(raw.cta, 64) || "Browse apps",
    target: text(raw.target, 48) || "All Apps",
    appIds: Array.isArray(raw.appIds) ? stringList(raw.appIds, 8, 255).filter((id) => known.has(id)) : [],
  };
}

function normalizeEditorial(value: unknown, base: string, appIds: readonly string[]): Editorial | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const hero = normalizeHero(raw.hero, base);
  if (!hero) return undefined;
  const known = new Set(appIds);
  const featured = Array.isArray(raw.featured)
    ? stringList(raw.featured, 16, 255).filter((id) => known.has(id))
    : [];
  const popular = Array.isArray(raw.popular)
    ? stringList(raw.popular, 16, 255).filter((id) => known.has(id))
    : [];
  const recent = Array.isArray(raw.recent)
    ? stringList(raw.recent, 16, 255).filter((id) => known.has(id))
    : [];
  const feature = normalizeFeature(raw.feature, base, known);
  const collections: EditorialCollection[] = [];
  if (Array.isArray(raw.collections)) {
    const seen = new Set<string>();
    for (const item of raw.collections.slice(0, 6)) {
      const collection = normalizeCollection(item, base);
      if (!collection || seen.has(collection.id)) continue;
      seen.add(collection.id);
      collections.push(collection);
    }
  }
  return {hero, featured, popular, recent, ...(feature ? {feature} : {}), collections};
}

export function normalizeCatalog(value: unknown, base: string): Catalog {
  const catalog = record(value);
  if (catalog.storeVersion !== 1) throw new CatalogUnavailableError("Catalog version is not supported.");
  if (!Array.isArray(catalog.apps) || catalog.apps.length > MAX_APPS) {
    throw new CatalogUnavailableError("Catalog app list is invalid.");
  }
  const apps: StoreApp[] = [];
  const seenApps = new Set<string>();
  for (const value of catalog.apps) {
    const app = normalizeApp(value, base);
    if (seenApps.has(app.id)) throw new CatalogUnavailableError("Catalog contains duplicate apps.");
    seenApps.add(app.id);
    apps.push(app);
  }
  const showcaseApps: StoreApp[] = [];
  if (catalog.showcase !== undefined) {
    if (!Array.isArray(catalog.showcase) || catalog.showcase.length > 64) {
      throw new CatalogUnavailableError("Catalog showcase list is invalid.");
    }
    const seenShowcase = new Set(seenApps);
    for (const value of catalog.showcase) {
      const app = normalizeApp(value, base);
      if (seenShowcase.has(app.id)) continue;
      seenShowcase.add(app.id);
      showcaseApps.push({...app, showcase: true});
    }
  }
  const themes: StoreTheme[] = [];
  if (catalog.themes !== undefined) {
    if (!Array.isArray(catalog.themes) || catalog.themes.length > MAX_THEMES) {
      throw new CatalogUnavailableError("Catalog theme list is invalid.");
    }
    const seenThemes = new Set<string>();
    for (const value of catalog.themes) {
      const theme = normalizeTheme(value, base);
      if (seenThemes.has(theme.id)) throw new CatalogUnavailableError("Catalog contains duplicate themes.");
      seenThemes.add(theme.id);
      themes.push(theme);
    }
  }
  apps.sort((left, right) => left.title.localeCompare(right.title));
  themes.sort((left, right) => left.title.localeCompare(right.title));
  const editorial = normalizeEditorial(catalog.editorial, base, apps.map((app) => app.id));
  const showcaseEditorial = normalizeEditorial(catalog.showcaseEditorial, base, showcaseApps.map((app) => app.id));
  return {
    storeVersion: 1,
    name: requiredText(catalog.name, 96),
    description: text(catalog.description, 1024),
    apps,
    themes,
    showcaseApps,
    ...(editorial ? {editorial} : {}),
    ...(showcaseEditorial ? {showcaseEditorial} : {}),
  };
}

/** The configured catalog source, including the built-in public default. */
export function catalogSource(): string {
  return process.env.CATALOG_FILE?.trim() || process.env.CATALOG_URL?.trim() || DEFAULT_CATALOG_URL;
}

/** True when a catalog can be read; the built-in default always qualifies. */
export function catalogConfigured(): boolean {
  return Boolean(catalogSource());
}

async function parseBytes(bytes: Uint8Array, source: string): Promise<Catalog> {
  if (bytes.byteLength > MAX_CATALOG_BYTES) throw new CatalogUnavailableError("Catalog is too large.");
  let value: unknown;
  try {
    value = JSON.parse(Buffer.from(bytes).toString("utf8"));
  } catch {
    throw new CatalogUnavailableError("Catalog is not valid JSON.");
  }
  return normalizeCatalog(value, source);
}

async function readDemo(): Promise<Catalog> {
  const file = path.join(process.cwd(), "data", "demo-store.json");
  const bytes = await fs.readFile(file);
  const catalog = await parseBytes(bytes, "https://raw.githubusercontent.com/rumahl/apps/main/store.json");
  return {...catalog, demo: true};
}

const GITHUB_API = "https://api.github.com";

/**
 * Maps a public raw.githubusercontent.com URL to the GitHub contents API.
 * The API is refreshed every 60 seconds, while the raw CDN keeps a five-minute
 * copy. A read-only token keeps the store close to the catalog commit.
 */
function githubContentsUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "raw.githubusercontent.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 4) return null;
  const [owner, repo, ref, ...rest] = parts;
  return `${GITHUB_API}/repos/${encodeURIComponent(owner!)}/${encodeURIComponent(repo!)}/contents/${rest.map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(ref!)}`;
}

function catalogGithubToken(): string {
  return (process.env.CATALOG_GITHUB_TOKEN || process.env.GITHUB_TOKEN || "").trim();
}

/**
 * Reads a published catalog file, preferring the GitHub contents API when a
 * token is available. The API has a 60-second cache; the raw CDN has five
 * minutes. Both return the exact published bytes.
 */
async function fetchPublishedBytes(source: string, accept: string, immutable = false): Promise<Uint8Array> {
  const cache = immutable ? "force-cache" : "no-store";
  const token = catalogGithubToken();
  const api = token ? githubContentsUrl(source) : null;
  if (api) {
    try {
      const response = await fetch(api, {
        headers: {
          accept: "application/vnd.github.raw+json",
          authorization: `Bearer ${token}`,
          "x-github-api-version": "2022-11-28",
        },
        cache,
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return new Uint8Array(await response.arrayBuffer());
    } catch {
      // Fall through to the public raw source.
    }
  }

  const response = await fetch(source, {
    headers: {accept},
    cache,
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new CatalogUnavailableError();
  return new Uint8Array(await response.arrayBuffer());
}

/** Loads the immutable detail file (version history and advisories) of an app. */
export async function loadAppDetail(app: StoreApp, source = catalogSource()): Promise<StoreApp> {
  if (!app.detailUrl && !(process.env.CATALOG_FILE?.trim() && app.detailPath)) return app;
  let bytes: Uint8Array | null = null;
  const local = process.env.CATALOG_FILE?.trim();
  if (local && app.detailPath) {
    try {
      bytes = new Uint8Array(await fs.readFile(path.resolve(path.dirname(local), app.detailPath)));
    } catch {
      bytes = null;
    }
  }
  if (!bytes) {
    if (!app.detailUrl) throw new CatalogUnavailableError("Catalog detail URL is missing.");
    bytes = await fetchPublishedBytes(app.detailUrl, "application/json", true);
  }
  if (app.detailBytes !== undefined && bytes.byteLength !== app.detailBytes) {
    throw new CatalogUnavailableError("Catalog detail size does not match.");
  }
  if (app.detailSha256) {
    const digest = createHash("sha256").update(bytes).digest("hex");
    if (digest !== app.detailSha256) throw new CatalogUnavailableError("Catalog detail hash does not match.");
  }
  let value: unknown;
  try {
    value = JSON.parse(Buffer.from(bytes).toString("utf8"));
  } catch {
    throw new CatalogUnavailableError("Catalog detail is not valid JSON.");
  }
  const detail = parseAppDetail(value, app.detailUrl ?? source, app.id);
  return {
    ...detail,
    ...(app.detailPath ? {detailPath: app.detailPath} : {}),
    ...(app.detailUrl ? {detailUrl: app.detailUrl} : {}),
    ...(app.detailSha256 ? {detailSha256: app.detailSha256} : {}),
    ...(app.detailBytes !== undefined ? {detailBytes: app.detailBytes} : {}),
  };
}

export async function getCatalog(): Promise<Catalog> {
  const file = process.env.CATALOG_FILE?.trim();
  if (file) {
    return parseBytes(await fs.readFile(path.resolve(file)), "https://raw.githubusercontent.com/rumahl/apps/main/store.json");
  }
  const source = catalogSource();
  let bytes: Uint8Array;
  try {
    bytes = await fetchPublishedBytes(source, "application/json");
  } catch {
    if (process.env.NODE_ENV !== "production" || process.env.STORE_DEMO === "1") return readDemo();
    throw new CatalogUnavailableError();
  }
  try {
    return await parseBytes(bytes, source);
  } catch (error) {
    if (process.env.NODE_ENV !== "production" || process.env.STORE_DEMO === "1") return readDemo();
    throw error;
  }
}

export function sourceUrl(): string {
  return process.env.STORE_SOURCE_URL?.trim() || "https://store.rumahl.com/api/catalog";
}

export function allCatalogApps(catalog: Catalog): StoreApp[] {
  return [...catalog.apps, ...catalog.showcaseApps];
}

export function findApp(catalog: Catalog, id: string): StoreApp | undefined {
  return allCatalogApps(catalog).find((app) => app.id === id);
}

export function findTheme(catalog: Catalog, id: string): StoreTheme | undefined {
  return catalog.themes.find((theme) => theme.id === id);
}

/** The signed catalog bytes exactly as published. */
export async function catalogBytes(): Promise<ArrayBuffer> {
  const file = process.env.CATALOG_FILE?.trim();
  if (file) {
    const bytes = await fs.readFile(path.resolve(file));
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  }
  const fetched = await fetchPublishedBytes(catalogSource(), "application/json");
  if (fetched.byteLength > MAX_CATALOG_BYTES) throw new CatalogUnavailableError();
  return fetched.buffer.slice(fetched.byteOffset, fetched.byteOffset + fetched.byteLength) as ArrayBuffer;
}

function catalogSignatureSource(): string {
  const configured = process.env.CATALOG_SIGNATURE_URL?.trim();
  if (configured) return configured;
  const url = new URL(catalogSource());
  if (!url.pathname.endsWith("/store.json")) {
    throw new CatalogUnavailableError("This catalog has no signature URL.");
  }
  url.pathname = url.pathname.replace(/store\.json$/, "store.sig.json");
  return url.href;
}

/** Detached catalog signature, by convention next to store.json. */
export async function catalogSignatureBytes(): Promise<ArrayBuffer> {
  const file = process.env.CATALOG_SIGNATURE_FILE?.trim();
  if (file) {
    const bytes = await fs.readFile(path.resolve(file));
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  }
  const fetched = await fetchPublishedBytes(catalogSignatureSource(), "application/json");
  if (fetched.byteLength > 64 * 1024) throw new CatalogUnavailableError();
  return fetched.buffer.slice(fetched.byteOffset, fetched.byteOffset + fetched.byteLength) as ArrayBuffer;
}

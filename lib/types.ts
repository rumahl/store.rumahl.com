export interface StoreAppSecurity {
  /** Public advisory identifier, such as a GHSA or CVE id. */
  advisory?: string;
  severity?: "critical" | "high" | "medium" | "low";
  summary?: string;
}

export interface StoreAppAdvisory {
  id: string;
  severity?: "critical" | "high" | "medium" | "low";
  summary?: string;
  url?: string;
  /** First release that fixes this advisory. */
  fixed?: string;
}

export interface StoreAppRelease {
  version: string;
  releaseNotes: string;
  publishedAt?: string;
  /** Immutable package envelope for this exact version. */
  packageUrl?: string;
  /** Upstream release page with the full notes. */
  releaseNotesUrl?: string;
  /** The catalog carries a verified signature for this version. */
  signed?: boolean;
  /** The release fixes a known vulnerability. */
  security?: StoreAppSecurity;
  /** This release is affected by one or more public advisories. */
  vulnerable?: boolean;
  advisories?: StoreAppAdvisory[];
  /** Maintenance line, such as "2" or "2026.12". */
  line?: string;
  /** Release channel, such as stable or beta. */
  channel?: string;
}

export interface StoreAppLine {
  id: string;
  label: string;
  channel: string;
  version: string;
  status: "active" | "lts" | "deprecated" | "eol";
  /** A maintained line is offered as a choice; other lines only appear in history. */
  maintained?: boolean;
  recommended?: boolean;
  until?: string;
  publishedAt?: string;
  packageUrl?: string;
  security?: StoreAppSecurity;
}

export interface StoreAppServiceSharingEnv {
  host?: string;
  port?: string;
  database?: string;
  user?: string;
  password?: string;
}

export interface StoreAppService {
  id: string;
  /** Pinned container image reference; the digest is authoritative. */
  image: string;
  /** Stable service kind used to match a shared provider, such as postgresql. */
  kind?: string;
  /** Whether apps may use one shared provider instance instead of a private copy. */
  shareable?: boolean;
  /** Environment variables a shared provider must fill in. */
  sharingEnv?: StoreAppServiceSharingEnv;
  /** Minimum provider version this service accepts. */
  minVersion?: string;
  /** Exact provider version this service requires. */
  fixedVersion?: string;
  dependsOn?: string[];
}

export interface StoreAppServiceProvider {
  kind: string;
  isolation: "database" | "keyspace";
}

export interface StoreApp {
  id: string;
  title: string;
  version: string;
  summary: string;
  description: string;
  releaseNotes: string;
  versionHistory?: StoreAppRelease[];
  /** Maintained release lines and channels, newest first. */
  releaseLines?: StoreAppLine[];
  publisher: string;
  /** Upstream project or author, shown as the developer. */
  developer: string;
  /** Verified GitHub account for the developer, when a maintainer ran the CLI. */
  developerGithub: string;
  developerOrg: string;
  developerVerified: {user: string; org: string | null; method: string; checkedAt: string} | null;
  /** Stable publisher identity used for the publisher page and the trust store. */
  publisherId: string;
  /** The catalog package carries a verified signature. */
  signed: boolean;
  /** The account that uploaded this listing, which can differ from the publisher. */
  submittedBy: string;
  packageUrl: string;
  sourceUrl: string | null;
  categories: string[];
  /** Free-form search tags from the source listing. */
  searchTags?: string[];
  iconUrl: string | null;
  screenshots: string[];
  /** Layout hint for screenshot galleries. */
  screenshotAspect?: "portrait";
  rating: number | null;
  downloads: number | null;
  featured: boolean;
  permissions: string[];
  systemRequirements?: string[];
  supportedArchitectures?: string[];
  dependencies?: string[];
  license?: string;
  integrations?: string[];
  fullAccess: boolean;
  /** Signed system app or service; services are background-only in the OS. */
  system?: "app" | "service";
  runtime: string;
  lifecycle: string;
  /** Container services the app installs, including its main container. */
  services?: StoreAppService[];
  /** Set when this app is itself a shared service provider. */
  service?: StoreAppServiceProvider;
  /** A curated upcoming release using a real project, without a signed package. */
  showcase: boolean;
  /** ISO 8601 timestamp when the upcoming release is expected, when known. */
  availableAt?: string | null;
  /** Human availability text used when no date is known. */
  availabilityNote?: string;
  /** The maintainer identity that curated this upcoming release. */
  curatedBy?: string;
  /** Split catalog: immutable detail file with version history and advisories. */
  detailPath?: string;
  detailUrl?: string;
  detailSha256?: string;
  detailBytes?: number;
}

export interface StoreTheme {
  id: string;
  title: string;
  version: string;
  summary: string;
  description: string;
  author: string;
  packageUrl: string;
  categories: string[];
  modes: string[];
  iconUrl: string | null;
  screenshots: string[];
  featured: boolean;
}

export interface EditorialHero {
  eyebrow: string;
  title: string;
  summary: string;
  cta: string;
  target: string;
  image: string | null;
}

export interface EditorialCollection {
  id: string;
  title: string;
  summary: string;
  category: string;
  image: string | null;
}

export interface EditorialFeature {
  eyebrow: string;
  title: string;
  summary: string;
  cta: string;
  target: string;
  appIds: string[];
}

export interface Editorial {
  hero: EditorialHero;
  featured: string[];
  popular: string[];
  recent: string[];
  feature?: EditorialFeature;
  collections: EditorialCollection[];
}

export interface Catalog {
  storeVersion: 1;
  name: string;
  description: string;
  apps: StoreApp[];
  themes: StoreTheme[];
  editorial?: Editorial;
  /** Curated upcoming releases; not signed packages. */
  showcaseApps: StoreApp[];
  /** Discovery content for upcoming releases. */
  showcaseEditorial?: Editorial;
  /** True when the response came from the local demo fixture. */
  demo?: boolean;
}

import {allCatalogApps} from "@/lib/catalog";
import {serviceFactForKind, serviceKindForImage} from "@/lib/service-catalog";
import type {Catalog, StoreApp, StoreAppService, StoreAppServiceProvider} from "@/lib/types";

export interface StoreServiceUsage {
  kind: string;
  name: string;
  summary: string;
  projectUrl: string;
  logo: string;
  /** Apps that use this service in their runtime stack. */
  apps: StoreApp[];
  /** The same apps paired with the exact service entry they declare. */
  usages: Array<{app: StoreApp; service: StoreAppService}>;
  /** Apps that ship a private copy and cannot use the shared provider. */
  dedicatedApps: StoreApp[];
  /** The standalone provider package, when one is published. */
  provider?: StoreApp;
  providerService?: StoreAppServiceProvider;
  isolation?: StoreAppServiceProvider["isolation"];
  version?: string;
  shareable: boolean;
}

function kindOf(service: StoreAppService): string | null {
  return service.kind ?? serviceKindForImage(service.image);
}

export function serviceEntries(catalog: Catalog): StoreServiceUsage[] {
  const apps = allCatalogApps(catalog);
  const providers = new Map<string, StoreApp>();
  for (const app of apps) {
    if (!app.service) continue;
    const current = providers.get(app.service.kind);
    if (!current || (!current.signed && app.signed)) providers.set(app.service.kind, app);
  }

  const groups = new Map<string, StoreServiceUsage>();
  for (const app of apps) {
    for (const service of app.services ?? []) {
      const kind = kindOf(service);
      if (!kind) continue;
      const fact = serviceFactForKind(kind);
      if (!fact) continue;
      const provider = providers.get(kind);
      if (provider && provider.id === app.id) continue;
      let entry = groups.get(kind);
      if (!entry) {
        entry = {
          kind,
          name: fact.name,
          summary: fact.summary,
          projectUrl: fact.projectUrl,
          logo: fact.logo,
          apps: [],
          usages: [],
          dedicatedApps: [],
          shareable: true,
        };
        groups.set(kind, entry);
      }
      if (!entry.apps.some((item) => item.id === app.id)) entry.apps.push(app);
      entry.usages.push({app, service});
      if (service.shareable === false && !entry.dedicatedApps.some((item) => item.id === app.id)) {
        entry.dedicatedApps.push(app);
      }
      if (service.shareable === false) entry.shareable = false;
    }
  }

  // A standalone provider is itself a service entry even when no published
  // app declares a dependency on it yet.
  for (const [kind, provider] of providers) {
    if (groups.has(kind)) continue;
    const fact = serviceFactForKind(kind);
    if (!fact) continue;
    groups.set(kind, {
      kind,
      name: fact.name,
      summary: fact.summary,
      projectUrl: fact.projectUrl,
      logo: fact.logo,
      apps: [],
      usages: [],
      dedicatedApps: [],
      shareable: true,
      provider,
      providerService: provider.service,
      isolation: provider.service?.isolation,
      version: provider.version,
    });
  }

  for (const [kind, entry] of groups) {
    const provider = providers.get(kind);
    if (provider) {
      entry.provider = provider;
      entry.providerService = provider.service;
      entry.isolation = provider.service?.isolation;
      entry.version = provider.version;
      entry.shareable = entry.shareable || provider.service?.isolation !== undefined;
    }
    entry.apps.sort((left, right) => left.title.localeCompare(right.title, "en"));
    entry.usages.sort((left, right) => left.app.title.localeCompare(right.app.title, "en"));
    entry.dedicatedApps.sort((left, right) => left.title.localeCompare(right.title, "en"));
  }

  return [...groups.values()].sort((left, right) => {
    const providerRank = Number(Boolean(right.provider)) - Number(Boolean(left.provider));
    return providerRank || right.apps.length - left.apps.length || left.name.localeCompare(right.name, "en");
  });
}

export function serviceEntry(catalog: Catalog, kind: string): StoreServiceUsage | undefined {
  return serviceEntries(catalog).find((entry) => entry.kind === kind);
}

export function serviceUsageForApp(catalog: Catalog, app: StoreApp): StoreServiceUsage | undefined {
  return app.service ? serviceEntry(catalog, app.service.kind) : undefined;
}

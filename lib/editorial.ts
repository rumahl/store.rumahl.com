import {categoryHref} from "./taxonomy";
import type {Catalog, Editorial, EditorialCollection, EditorialFeature, EditorialHero, StoreApp} from "./types";

export interface ResolvedFeature extends EditorialFeature {
  apps: StoreApp[];
}

export interface ResolvedEditorial {
  hero: EditorialHero;
  featuredApps: StoreApp[];
  popularApps: StoreApp[];
  recentApps: StoreApp[];
  feature: ResolvedFeature;
  collections: EditorialCollection[];
  categories: string[];
}

function uniqueApps(apps: StoreApp[]): StoreApp[] {
  const seen = new Set<string>();
  const result: StoreApp[] = [];
  for (const app of apps) {
    if (seen.has(app.id)) continue;
    seen.add(app.id);
    result.push(app);
  }
  return result;
}

function fallbackHero(catalog: Catalog): EditorialHero {
  const apps = [...catalog.apps, ...catalog.showcaseApps];
  const lead = apps.find((app) => app.featured) ?? apps[0];
  return {
    eyebrow: "Featured",
    title: "Apps for a more capable home",
    summary: catalog.description || "Signed apps and themes for rumahl OS, curated for your home and your work.",
    cta: "Explore the collection",
    target: "featured",
    image: lead?.screenshots[0] ?? null,
  };
}

function fallbackCollections(catalog: Catalog, categories: string[]): EditorialCollection[] {
  const collections: EditorialCollection[] = [];
  const add = (id: string, title: string, summary: string, category: string, app?: StoreApp) => {
    if (collections.length >= 3) return;
    collections.push({
      id,
      title,
      summary,
      category,
      image: app?.screenshots[0] ?? app?.iconUrl ?? null,
    });
  };
  const allApps = [...catalog.apps, ...catalog.showcaseApps];
  for (const category of categories) {
    if (collections.length >= 3) break;
    const apps = allApps.filter((app) => app.categories.includes(category));
    const lead = apps.find((app) => app.screenshots.length > 0) ?? apps[0];
    add(category.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-"), category, `Apps for ${category.toLocaleLowerCase()}.`, category, lead);
  }
  const lead = allApps.find((app) => app.featured && app.screenshots.length > 0) ?? allApps.find((app) => app.screenshots.length > 0) ?? allApps[0];
  add("all-apps", "The whole catalog", "Every signed app in the public store, in one place.", "All Apps", lead);
  add("new", "New and noteworthy", "Recent additions from the publishers you trust.", "All Apps", allApps.find((app) => app.featured) ?? lead);
  return collections.slice(0, 3);
}

export function resolveEditorial(catalog: Catalog): ResolvedEditorial {
  const allApps = [...catalog.apps, ...catalog.showcaseApps];
  const categories = [...new Set(allApps.flatMap((app) => app.categories))].sort((left, right) => left.localeCompare(right));
  const editorial: Editorial | undefined = catalog.showcaseApps.length && catalog.showcaseEditorial ? catalog.showcaseEditorial : catalog.editorial;
  const featured = editorial?.featured?.length
    ? uniqueApps(editorial.featured.map((id) => allApps.find((app) => app.id === id)).filter((app): app is StoreApp => Boolean(app)))
    : [];
  const featuredApps = uniqueApps([
    ...featured,
    ...allApps.filter((app) => app.featured),
    ...allApps,
  ]).slice(0, 5);
  const collections = editorial?.collections?.length
    ? editorial.collections.slice(0, 3)
    : fallbackCollections(catalog, categories);
  const byIds = (ids: readonly string[] | undefined, fallback: readonly StoreApp[]): StoreApp[] => {
    const picked = (ids ?? []).map((id) => allApps.find((app) => app.id === id)).filter((app): app is StoreApp => Boolean(app));
    return uniqueApps([...picked, ...fallback]).slice(0, 4);
  };
  const popularApps = byIds(editorial?.popular, featuredApps);
  const recentApps = byIds(editorial?.recent, [...allApps].reverse());
  const feature: ResolvedFeature = editorial?.feature
    ? {
      ...editorial.feature,
      apps: uniqueApps(editorial.feature.appIds.map((id) => allApps.find((app) => app.id === id)).filter((app): app is StoreApp => Boolean(app))),
    }
    : {
      eyebrow: "Your private cloud",
      title: "Make your data feel at home.",
      summary: "Small, local tools for notes, time and everyday work.",
      cta: "Browse apps",
      target: "All Apps",
      appIds: featuredApps.map((app) => app.id),
      apps: featuredApps,
    };
  return {
    hero: editorial?.hero ?? fallbackHero(catalog),
    featuredApps,
    popularApps,
    recentApps,
    feature,
    collections,
    categories,
  };
}

export function collectionHref(collection: EditorialCollection): string {
  return `/collections/${encodeURIComponent(collection.id)}`;
}

export function targetHref(target: string): string {
  if (target === "featured") return "#featured";
  if (target === "all" || target === "All Apps") return "/apps";
  if (target.startsWith("http")) return target;
  return categoryHref(target);
}

export function runtimeLabel(runtime: string): string {
  if (runtime === "container") return "Container app";
  if (runtime === "native") return "Native app";
  return "Web app";
}

import type {Metadata} from "next";
import Link from "next/link";
import {AppListCard} from "@/components/AppListCard";
import {StoreCategories} from "@/components/StoreCategories";
import {CategoryIcon} from "@/components/CategoryIcon";
import {categoryTone} from "@/lib/category-tone";
import {categoryHref} from "@/lib/taxonomy";
import type {StoreApp} from "@/lib/types";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {resolveEditorial} from "@/lib/editorial";
import {searchApps} from "@/lib/search";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Apps",
  description: "Browse signed apps for rumahl OS: local-first tools, services and experiments.",
};

interface SearchParams {
  q?: string | string[];
  category?: string | string[];
  sort?: string | string[];
  availability?: string | string[];
}

function readParam(input: string | string[] | undefined, limit: number) {
  return ((Array.isArray(input) ? input[0] : input) ?? "").trim().slice(0, limit);
}

export default async function AppsPage({searchParams}: {searchParams: Promise<SearchParams>}) {
  const params = await searchParams;
  const catalog = await getCatalog();
  const {categories, featuredApps} = resolveEditorial(catalog);
  const query = readParam(params.q, 120);
  const category = readParam(params.category, 48);
  const sort = params.sort === "featured" ? "featured" : "az";
  const requestedAvailability = params.availability === "installable" || params.availability === "upcoming" || params.availability === "examples" ? params.availability : "";
  const availability = requestedAvailability === "examples" ? "upcoming" : requestedAvailability;
  const featured = new Set(featuredApps.map((app) => app.id));
  const allApps = allCatalogApps(catalog);
  const matchedIds = query ? new Set(searchApps(allApps, query, allApps.length).map((app) => app.id)) : null;
  const apps = allApps.filter((app) => {
    if (matchedIds && !matchedIds.has(app.id)) return false;
    if (category && !app.categories.includes(category)) return false;
    if (availability === "installable" && app.showcase) return false;
    if (availability === "upcoming" && !app.showcase) return false;
    return true;
  }).sort((left, right) => {
    const priority = sort === "featured" ? Number(featured.has(right.id)) - Number(featured.has(left.id)) : 0;
    return priority || left.title.localeCompare(right.title, "en");
  });

  const filtered = Boolean(query || category || availability);
  const catalogHref = ({
    nextCategory = category,
    nextSort = sort,
    nextAvailability = availability,
  }: {
    nextCategory?: string;
    nextSort?: typeof sort;
    nextAvailability?: typeof availability;
  }) => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (nextCategory) next.set("category", nextCategory);
    if (nextSort === "featured") next.set("sort", nextSort);
    if (nextAvailability) next.set("availability", nextAvailability);
    return next.size ? `/apps?${next}` : "/apps";
  };

  const byCategory = new Map<string, StoreApp[]>();
  const uncategorized: StoreApp[] = [];
  for (const app of apps) {
    if (!app.categories.length) uncategorized.push(app);
    for (const name of new Set(app.categories)) {
      const entries = byCategory.get(name);
      if (entries) entries.push(app);
      else byCategory.set(name, [app]);
    }
  }
  const groups = category
    ? [[category, apps] as const]
    : [
      ...categories.flatMap((name) => {
        const entries = byCategory.get(name);
        return entries ? [[name, entries] as const] : [];
      }),
      ...(uncategorized.length ? [[null, uncategorized] as const] : []),
    ];

  return <div className="store-catalog">
    <header className="store-catalog-head">
      <h1>All apps<span>.</span></h1>
      <StoreCategories categories={categories} active={category} categoryHref={(nextCategory) => nextCategory ? categoryHref(nextCategory) : "/apps"} />
    </header>

    <div className="store-results-bar">
      <p className="store-result-note">
        {apps.length} {apps.length === 1 ? "listing" : "listings"}{query ? ` for “${query}”` : ""}
        {filtered ? <> · <Link href="/apps">Clear filters</Link></> : null}
      </p>
      <div className="store-results-controls">
        <nav className="store-sort" aria-label="Listing type">
          {([
            ["", "All"],
            ["installable", "Installable"],
            ["upcoming", "Upcoming"],
          ] as const).map(([value, label]) => <Link
            key={label}
            href={catalogHref({nextAvailability: value})}
            aria-current={availability === value ? "true" : undefined}
          >{label}</Link>)}
        </nav>
        <nav className="store-sort" aria-label="Sort apps within categories">
          <Link href={catalogHref({nextSort: "az"})} aria-current={sort === "az" ? "true" : undefined}>A–Z</Link>
          <Link href={catalogHref({nextSort: "featured"})} aria-current={sort === "featured" ? "true" : undefined}>Featured</Link>
        </nav>
      </div>
    </div>

    {apps.length ? <div className="store-catalog-groups">
      {groups.map(([name, entries], index) => <section key={name ?? ""} data-wide={entries.length > 3} aria-labelledby={`catalog-category-${index}`}>
        <h2 id={`catalog-category-${index}`}>
          {name
            ? <Link href={categoryHref(name)} className="store-catalog-category-title" data-tone={categoryTone(name)}>
              <span><CategoryIcon category={name} /></span>{name}
            </Link>
            : <span className="store-catalog-category-title" data-tone={categoryTone()}>
              <span><CategoryIcon category="All apps" /></span>Other apps
            </span>}
        </h2>
        <div className="store-app-list-grid">{entries.map((app) => <AppListCard key={app.id} app={app} />)}</div>
      </section>)}
    </div> : <div className="store-empty">
      <h2>{filtered ? "No apps match these filters." : "The catalog is empty."}</h2>
      {filtered ? <Link href="/apps" className="rwds-button" data-variant="secondary">Show all apps</Link> : null}
    </div>}
  </div>;
}

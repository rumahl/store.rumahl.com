import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {AppListCard} from "@/components/AppListCard";
import {CategoryIcon} from "@/components/CategoryIcon";
import {CollectionCard} from "@/components/CollectionCard";
import {SectionHead} from "@/components/SectionHead";
import {StoreCategories} from "@/components/StoreCategories";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {categoryTone} from "@/lib/category-tone";
import {collectionPreviewApps, collectionSections} from "@/lib/collections";
import {resolveEditorial} from "@/lib/editorial";
import {categoryDescription, categoryFromSlug} from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

async function resolveCategory(slug: string) {
  const catalog = await getCatalog();
  const allApps = allCatalogApps(catalog);
  const categories = [...new Set(allApps.flatMap((app) => app.categories))].sort((left, right) => left.localeCompare(right, "en"));
  const category = categoryFromSlug(slug, categories);
  const apps = category
    ? allApps
      .filter((app) => app.categories.includes(category))
      .sort((left, right) => Number(right.featured) - Number(left.featured) || left.title.localeCompare(right.title, "en"))
    : [];
  return {catalog, allApps, categories, category, apps};
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const {slug} = await params;
  const {category, apps} = await resolveCategory(decodeURIComponent(slug));
  return category
    ? {title: `${category} apps`, description: `${categoryDescription(category)} ${apps.length} listings for rumahl OS.`}
    : {title: "Category not found"};
}

export default async function CategoryPage({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  const {catalog, allApps, categories, category, apps} = await resolveCategory(decodeURIComponent(slug));
  if (!category) notFound();
  const installable = apps.filter((app) => !app.showcase);
  const examples = apps.filter((app) => app.showcase);
  const {collections} = resolveEditorial(catalog);
  const related = collections
    .filter((collection) => collection.category === category && collectionSections(collection, allApps).length > 0)
    .slice(0, 3);

  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>{category}</span>
    </nav>
    <header className="store-page-head store-page-head--catalog">
      <span className="store-eyebrow">Category</span>
      <h1>{category}</h1>
      <p>{categoryDescription(category)}</p>
      <div className="store-page-actions">
        <span className="store-category-chip" data-tone={categoryTone(category)}>
          <CategoryIcon category={category} /> {apps.length} {apps.length === 1 ? "app" : "apps"}
        </span>
        <Link href="/apps" className="rwds-button" data-variant="secondary">All apps</Link>
      </div>
    </header>

    <div className="store-home-feed">
      {installable.length ? <section>
        <SectionHead title="Ready to install" action="All installable apps" actionHref="/apps?availability=installable" />
        <div className="store-app-list-grid">{installable.map((app) => <AppListCard key={app.id} app={app} />)}</div>
      </section> : null}

      {examples.length ? <section>
        <SectionHead title={installable.length ? "Example listings" : "Apps to explore"} />
        <div className="store-app-list-grid">{examples.map((app) => <AppListCard key={app.id} app={app} />)}</div>
      </section> : null}

      {related.length ? <section>
        <SectionHead title="Collections with these apps" action="All collections" actionHref="/collections" />
        <div className="store-collections">
          {related.map((collection) => <CollectionCard
            key={collection.id}
            collection={collection}
            apps={collectionPreviewApps(collection, allApps)}
          />)}
        </div>
      </section> : null}

      <section>
        <SectionHead title="Other categories" />
        <StoreCategories categories={categories} active={category} />
      </section>
    </div>
  </>;
}

import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {AppListCard} from "@/components/AppListCard";
import {CollectionCard} from "@/components/CollectionCard";
import {SectionHead} from "@/components/SectionHead";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {collectionAppCount, collectionPreviewApps, collectionSections, collectionStory} from "@/lib/collections";
import {resolveEditorial} from "@/lib/editorial";
import {categoryHref} from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

async function resolveCollection(id: string) {
  const catalog = await getCatalog();
  const {collections} = resolveEditorial(catalog);
  const collection = collections.find((entry) => entry.id === id);
  return {catalog, collections, collection};
}

export async function generateMetadata({params}: {params: Promise<{id: string}>}): Promise<Metadata> {
  const {id} = await params;
  const {collection} = await resolveCollection(decodeURIComponent(id));
  return collection
    ? {title: collection.title, description: collection.summary}
    : {title: "Collection not found"};
}

export default async function CollectionPage({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const {catalog, collections, collection} = await resolveCollection(decodeURIComponent(id));
  if (!collection) notFound();
  const allApps = allCatalogApps(catalog);
  const story = collectionStory(collection);
  const sections = collectionSections(collection, allApps);
  const total = collectionAppCount(collection, allApps);
  const category = collection.category && collection.category !== "All Apps" && collection.category !== "All"
    && allApps.some((app) => app.categories.includes(collection.category))
    ? collection.category
    : null;
  const others = collections.filter((entry) => entry.id !== collection.id);

  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/collections">Collections</Link><span>/</span><span>{collection.title}</span>
    </nav>
    <header className="store-page-head store-page-head--catalog">
      <span className="store-eyebrow">{story.eyebrow} · {total} {total === 1 ? "app" : "apps"}</span>
      <h1>{collection.title}</h1>
      <p>{collection.summary}</p>
      <p className="store-prose store-prose--muted">{story.intro}</p>
      <div className="store-page-actions">
        <Link href="/apps" className="rwds-button" data-variant="secondary">Browse all apps</Link>
        {category ? <Link href={categoryHref(category)} className="rwds-button" data-variant="secondary">More in {category}</Link> : null}
      </div>
    </header>

    <div className="store-home-feed">
      {sections.map((section) => <section key={section.title}>
        <SectionHead title={section.title} />
        <div className="store-app-list-grid">
          {section.apps.map((app) => <AppListCard key={app.id} app={app} />)}
        </div>
      </section>)}

      {!sections.length ? <section>
        <p className="store-empty-note">The apps for this collection are on their way. <Link href="/apps">Browse the catalog</Link> in the meantime.</p>
      </section> : null}

      {others.length ? <section>
        <SectionHead title="More collections" action="All collections" actionHref="/collections" />
        <div className="store-collections">
          {others.map((entry) => <CollectionCard
            key={entry.id}
            collection={entry}
            apps={collectionPreviewApps(entry, allApps)}
          />)}
        </div>
      </section> : null}
    </div>
  </>;
}

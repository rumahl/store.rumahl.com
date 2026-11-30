import type {Metadata} from "next";
import Link from "next/link";
import {CollectionCard} from "@/components/CollectionCard";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {collectionPreviewApps} from "@/lib/collections";
import {resolveEditorial} from "@/lib/editorial";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description: "Curated collections of apps for rumahl OS: the control room, the private cloud and the tools for making things.",
};

export default async function CollectionsPage() {
  const catalog = await getCatalog();
  const {collections} = resolveEditorial(catalog);
  const allApps = allCatalogApps(catalog);
  return <>
    <header className="store-page-head store-page-head--catalog">
      <span className="store-eyebrow">Collections</span>
      <h1>Collections<span>.</span></h1>
      <p>Curated groups of apps for one job at a time. Each collection has its own reading order, so you can start with the app that makes the rest click.</p>
    </header>
    <section className="store-section store-section--tight">
      {collections.length
        ? <div className="store-collections">
          {collections.map((collection) => <CollectionCard
            key={collection.id}
            collection={collection}
            apps={collectionPreviewApps(collection, allApps)}
          />)}
        </div>
        : <div className="store-empty">
          <h2>No collections yet.</h2>
          <p>Collections are curated with every catalog update. In the meantime, browse the full catalog.</p>
          <Link href="/apps" className="rwds-button" data-variant="secondary">Browse all apps</Link>
        </div>}
    </section>
  </>;
}

import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {AppListCard} from "@/components/AppListCard";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {publisherKey, publisherSlug} from "@/lib/publishers";

export const dynamic = "force-dynamic";

async function resolvePublisher(slug: string) {
  const catalog = await getCatalog();
  const apps = allCatalogApps(catalog);
  // Stable publisher IDs first; older catalog entries and showcase listings
  // only carry a display name, which stays reachable for compatibility.
  const byId = apps.filter((app) => app.publisherId && publisherSlug(app.publisherId) === slug);
  const selected = byId.length
    ? byId
    : apps.filter((app) => app.publisher && publisherSlug(app.publisher) === slug);
  const name = selected[0]?.publisherId || selected[0]?.publisher || "";
  // Only show a display name when every listing under this identity agrees;
  // a packaging publisher covers several upstream projects.
  const displays = [...new Set(selected.map((app) => app.publisher).filter(Boolean))];
  const display = displays.length === 1 ? displays[0] : "";
  return {catalog, apps: selected, name, display};
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const {slug} = await params;
  const {apps, name} = await resolvePublisher(decodeURIComponent(slug));
  return apps.length
    ? {title: name, description: `Apps and example listings published by ${name} for rumahl OS.`}
    : {title: "Publisher not found"};
}

export default async function PublisherPage({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  const {apps, name, display} = await resolvePublisher(decodeURIComponent(slug));
  if (!apps.length) notFound();
  const installable = apps.filter((app) => !app.showcase).length;
  const publisherKeyUsed = publisherKey(apps[0]);
  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>{name}</span>
    </nav>
    <section className="store-page-head store-page-head--publisher">
      <span className="store-eyebrow">Publisher</span>
      <h1>{name}</h1>
      <p>{apps.length} {apps.length === 1 ? "listing" : "listings"}{installable ? `, ${installable} installable in rumahl OS` : ""}.</p>
      {display && display !== name ? <p className="store-fineprint">Catalog name: {display}. Publisher ID: <code>{publisherKeyUsed}</code>.</p> : null}
    </section>
    <section className="store-section store-section--tight">
      <div className="store-app-list-grid">
        {apps.map((app) => <AppListCard key={app.id} app={app} />)}
      </div>
    </section>
  </>;
}

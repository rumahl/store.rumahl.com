import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {AppListCard} from "@/components/AppListCard";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {developerSlug} from "@/lib/people";

export const dynamic = "force-dynamic";

async function resolveDeveloper(slug: string) {
  const catalog = await getCatalog();
  const apps = allCatalogApps(catalog).filter((app) => {
    const name = app.developer || app.publisher;
    return Boolean(name) && developerSlug(name) === slug;
  });
  const verified = apps.find((app) => app.developerVerified)?.developerVerified ?? null;
  return {apps, name: apps[0]?.developer || apps[0]?.publisher || "", verified};
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const {slug} = await params;
  const {apps, name} = await resolveDeveloper(decodeURIComponent(slug));
  return apps.length
    ? {title: `${name} — rumahl store`, description: `Apps and projects by ${name} in the rumahl store.`}
    : {title: "Developer not found"};
}

export default async function DeveloperPage({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  const {apps, name, verified} = await resolveDeveloper(decodeURIComponent(slug));
  if (!apps.length) notFound();
  const installable = apps.filter((app) => !app.showcase).length;
  const github = verified?.user || apps[0]?.developerGithub;
  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>{name}</span>
    </nav>
    <section className="store-page-head store-page-head--publisher">
      <span className="store-eyebrow">Developer</span>
      <h1>{name}</h1>
      <p>{apps.length} {apps.length === 1 ? "listing" : "listings"}{installable ? `, ${installable} installable in rumahl OS` : ""}.</p>
      {verified ? <p className="developer-verified"><span aria-hidden="true">✓</span> GitHub account verified{verified.org ? ` · member of ${verified.org}` : ""}.</p> : null}
      <div className="store-page-actions">
        {github ? <a className="rwds-button" data-variant="secondary" href={`https://github.com/${encodeURIComponent(github)}`} target="_blank" rel="noreferrer noopener">GitHub profile</a> : null}
        {verified?.org ? <a className="store-section-link" href={`https://github.com/${encodeURIComponent(verified.org)}`} target="_blank" rel="noreferrer noopener">{verified.org} on GitHub</a> : null}
      </div>
    </section>
    <section className="store-section store-section--tight">
      <div className="store-app-list-grid">
        {apps.map((app) => <AppListCard key={app.id} app={app} />)}
      </div>
    </section>
  </>;
}

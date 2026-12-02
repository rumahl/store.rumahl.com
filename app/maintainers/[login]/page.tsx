import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {AppListCard} from "@/components/AppListCard";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {githubProfile, maintainerHref, maintainerLogin} from "@/lib/people";
import {VerifiedBadge} from "@/components/VerifiedBadge";

export const dynamic = "force-dynamic";

async function resolveMaintainer(login: string) {
  const catalog = await getCatalog();
  const apps = allCatalogApps(catalog).filter(
    (app) => app.submittedBy.toLowerCase() === login.toLowerCase(),
  );
  return {apps, login};
}

export async function generateMetadata({params}: {params: Promise<{login: string}>}): Promise<Metadata> {
  const {login} = await params;
  const {apps} = await resolveMaintainer(decodeURIComponent(login));
  return apps.length
    ? {title: `@${login} — rumahl store`, description: `Listings maintained by @${login} in the rumahl store.`}
    : {title: "Maintainer not found"};
}

export default async function MaintainerPage({params}: {params: Promise<{login: string}>}) {
  const {login: raw} = await params;
  const login = maintainerLogin(decodeURIComponent(raw));
  if (!login) notFound();
  const {apps} = await resolveMaintainer(login);
  if (!apps.length) notFound();
  const installable = apps.filter((app) => !app.showcase).length;
  const verified = apps.find((app) =>
    app.developerVerified
    && (app.developerVerified.user.toLowerCase() === login.toLowerCase()
      || app.developerGithub.toLowerCase() === login.toLowerCase())
  )?.developerVerified ?? null;
  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>@{login}</span>
    </nav>
    <section className="store-page-head store-page-head--publisher">
      <span className="store-eyebrow">Maintainer</span>
      <h1>@{login}</h1>
      <p>{apps.length} {apps.length === 1 ? "listing" : "listings"}{installable ? `, ${installable} installable in rumahl OS` : ""}.</p>
      {verified ? <p className="store-verified-line"><VerifiedBadge org={verified.org} /></p> : null}
      <div className="store-page-actions">
        <a className="rwds-button" data-variant="secondary" href={githubProfile(login)} target="_blank" rel="noreferrer noopener">GitHub profile</a>
        <Link className="store-section-link" href={maintainerHref(login)}>All maintained apps</Link>
      </div>
    </section>
    <section className="store-section store-section--tight">
      <div className="store-app-list-grid">
        {apps.map((app) => <AppListCard key={app.id} app={app} />)}
      </div>
    </section>
  </>;
}

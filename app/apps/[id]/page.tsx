import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {AppIcon} from "@/components/AppIcon";
import {AppGallery} from "@/components/AppGallery";
import {AppTechnicalDetails} from "@/components/AppTechnicalDetails";
import {RuntimeServices} from "@/components/RuntimeServices";
import {ServiceConsumers} from "@/components/ServiceConsumers";
import {PermissionCards} from "@/components/PermissionCards";
import {AppVersionHistory} from "@/components/AppVersionHistory";
import {AppListCard} from "@/components/AppListCard";
import {InstallDialog} from "@/components/InstallDialog";
import {ReportDialog} from "@/components/ReportDialog";
import {UpcomingAvailability} from "@/components/UpcomingAvailability";
import {UpcomingReleaseButton} from "@/components/UpcomingReleaseButton";
import {availabilityLabel, releaseDateLabel} from "@/lib/upcoming";
import {allCatalogApps, findApp, getCatalog} from "@/lib/catalog";
import {publisherHref, publisherKey} from "@/lib/publishers";
import {developerHref, githubProfile, maintainerHref, maintainerLogin} from "@/lib/people";
import {SignedBadge} from "@/components/SignedBadge";
import {VerifiedBadge} from "@/components/VerifiedBadge";
import {runtimeLabel} from "@/lib/editorial";
import {serviceEntry} from "@/lib/services";
import {categoryHref} from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({params}: {params: Promise<{id: string}>}): Promise<Metadata> {
  const {id} = await params;
  const catalog = await getCatalog();
  const app = findApp(catalog, decodeURIComponent(id));
  return app
    ? {title: app.title, description: app.summary || `${app.title} for rumahl OS.`}
    : {title: "App not found"};
}

export default async function AppDetailPage({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const catalog = await getCatalog();
  const app = findApp(catalog, decodeURIComponent(id));
  if (!app) notFound();
  const related = [...allCatalogApps(catalog)]
    .filter((entry) => entry.id !== app.id)
    .sort((left, right) => Number(right.categories.some((category) => app.categories.includes(category))) - Number(left.categories.some((category) => app.categories.includes(category))) || left.title.localeCompare(right.title))
    .slice(0, 3);
  const descriptionLines = (app.description || app.summary || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const bullets = descriptionLines.filter((line) => /^[-*•]\s+/.test(line)).map((line) => line.replace(/^[-*•]\s+/, ""));
  const prose = descriptionLines.filter((line) => !/^[-*•]\s+/.test(line));
  const hasBullets = bullets.length >= 2;
  const projectUrl = app.sourceUrl ?? app.packageUrl;
  const artwork = app.iconUrl ?? app.screenshots[0];
  const category = app.categories[0];
  const sharedService = app.service ? serviceEntry(catalog, app.service.kind) : undefined;
  const shareableServices = (app.services ?? []).filter((service) => service.kind && service.shareable !== false).length;
  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>{app.title}</span>
    </nav>

    <article className="store-detail store-detail--app store-detail--listing" data-app-accent>
      <header className="store-app-head store-app-head--artwork">
        {artwork ? <img className="store-app-head__wash" src={artwork} alt="" /> : null}
        <div className="store-app-head__identity">
          <AppIcon app={app} size="xl" />
          <div className="store-app-head__copy">
            <div className="store-app-head__eyebrow">
              <span>{app.categories[0] ?? "App"}</span>
              {app.system ? <><span>·</span><span className="store-system-badge">{app.system === "service" ? "System service" : "System app"}</span></> : null}
              {app.showcase ? <><span>·</span><span className="store-app-head__example">Upcoming release</span></> : null}
              {!app.showcase ? <><span>·</span><SignedBadge signed={app.signed} /></> : null}
              {app.fullAccess ? <><span>·</span><span className="store-app-head__warning">Full system access</span></> : null}
            </div>
            <h1>{app.title}</h1>
            <p className="store-app-head__tagline">{app.summary || (app.showcase ? "An upcoming app for rumahl OS." : "A signed app for rumahl OS.")}</p>
          </div>
          <div className="store-app-head__actions">
            {app.showcase
              ? <UpcomingReleaseButton />
              : <InstallDialog appId={app.id} appTitle={app.title} system={app.system} signed={app.signed} />}
            <ReportDialog app={app} />
          </div>
        </div>
      </header>

      {app.system && !app.signed ? <aside className="store-warning" role="alert">
        <strong>Unverified system app</strong>
        <p>This package could not be proven to come from rumahl. System apps have full access to this device and are a security risk if they do not come from rumahl.</p>
      </aside> : null}

      {app.fullAccess ? <aside className="store-warning" role="note">
        <strong>Broad access requested</strong>
        <p>This source marks the app as full system access. The signed manifest is still authoritative; read the permissions before installing.</p>
      </aside> : null}

      <dl className="store-app-metadata" aria-label="App information">
        {!app.showcase ? <div><dt>Version</dt><dd>{app.version}</dd></div> : null}
        <div><dt>Category</dt><dd>{category ? <Link href={categoryHref(category)}>{category}</Link> : "App"}</dd></div>
        {app.showcase
          ? <div><dt>Availability</dt><dd><UpcomingAvailability availableAt={app.availableAt} note={app.availabilityNote} /></dd></div>
          : <div><dt>Runtime</dt><dd>{runtimeLabel(app.runtime)}</dd></div>}
        {!app.showcase && app.runtime === "container" && app.services?.length
          ? <div><dt>Containers</dt><dd>{app.services.length}</dd></div>
          : null}
        {!app.showcase && shareableServices
          ? <div><dt>Shareable</dt><dd>{shareableServices} of {app.services?.length} containers</dd></div>
          : null}
        {app.service
          ? <div><dt>Service</dt><dd><Link href={`/services/${app.service.kind}`}>{app.service.kind}</Link> · {app.service.isolation === "database" ? "Database per app" : "Keyspace per app"}</dd></div>
          : null}
        <div><dt>Developer</dt><dd>{app.developer || app.publisher
          ? <><Link href={developerHref(app.developer || app.publisher)}>{app.developer || app.publisher}</Link>{app.developerVerified ? <VerifiedBadge short /> : null}</>
          : "—"}</dd></div>
        {!app.showcase ? <div><dt>Signature</dt><dd>{app.signed && publisherKey(app)
          ? <>Signed by <Link href={publisherHref(publisherKey(app))}>{app.publisher || app.publisherId}</Link></>
          : <span className="store-unsigned">Unsigned package</span>}</dd></div> : null}
        <div><dt>Maintained by</dt><dd>{app.submittedBy
          ? <><Link href={maintainerHref(app.submittedBy)}>@{app.submittedBy}</Link>{maintainerLogin(app.submittedBy)
            ? <a className="store-maintainer-github" href={githubProfile(app.submittedBy)} target="_blank" rel="noreferrer noopener" aria-label={`@${app.submittedBy} on GitHub`}>GitHub</a>
            : null}</>
          : "—"}</dd></div>
        <div><dt>{app.showcase ? "Status" : "Compatibility"}</dt><dd>{app.showcase ? "Upcoming release" : "rumahl OS"}</dd></div>
      </dl>

      {app.screenshots.length
        ? <AppGallery images={app.screenshots} title={app.title} aspect={app.screenshotAspect} wide />
        : <section className="store-app-gallery" aria-label="No screenshots">
          <div className="store-app-gallery__fallback">
            <AppIcon app={app} size="lg" />
            <span>{app.title}</span>
            <small>No screenshots provided.</small>
          </div>
        </section>}

      <div className="store-app-body">
        <div className="store-app-body__main">
          <section className="store-app-section">
            <span className="store-eyebrow">About</span>
            <h2>About {app.title}</h2>
            {hasBullets
              ? <>
                {prose.map((line, index) => <p key={`${line}:${index}`}>{line}</p>)}
                <ul className="store-feature-list">{bullets.map((line) => <li key={line}>{line}</li>)}</ul>
              </>
              : <p>{(prose.join(" ") || app.summary || "No description was provided by the publisher.")}</p>}
          </section>

          {app.searchTags?.length ? <section className="store-app-section store-app-tags">
            <span className="store-eyebrow">Tags</span>
            <h2>Search tags</h2>
            <div className="store-tag-list">{app.searchTags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </section> : null}

          <RuntimeServices app={app} />
          {sharedService ? <ServiceConsumers entry={sharedService} /> : null}
          <PermissionCards permissions={app.permissions} runtime={app.runtime} />
          <AppTechnicalDetails app={app} />
        </div>

        <aside className="store-app-body__aside">
          <AppVersionHistory app={app} projectUrl={projectUrl} />
          <div className="store-app-details">
            <span className="store-eyebrow">{app.showcase ? "Upcoming release" : "App details"}</span>
            <dl>
              {app.showcase
                ? <div><dt>Availability</dt><dd>{app.availableAt
                    ? <time dateTime={app.availableAt}>{releaseDateLabel(app.availableAt)}</time>
                    : availabilityLabel(null, app.availabilityNote)}</dd></div>
                : <div><dt>Lifecycle</dt><dd>{app.lifecycle === "always-on" ? "Always on" : "On demand"}</dd></div>}
              <div><dt>{app.showcase ? "Website" : "Source code"}</dt><dd><a href={projectUrl} rel="noreferrer">Open project ↗</a></dd></div>
              {!app.showcase ? <div><dt>Package</dt><dd><a href={app.packageUrl} rel="noreferrer">Open package JSON ↗</a></dd></div> : null}
              <div><dt>App ID</dt><dd><code>{app.id}</code></dd></div>
            </dl>
          </div>

          <div className="store-trust">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 8.5-4-1-7-4.1-7-8.5V6Z" /><path d="m9 12 2 2 4-4" /></svg>
            <div><strong>{app.showcase ? "Upcoming release" : "Signed, not certified"}</strong><p>{app.showcase ? `Curated by ${app.curatedBy || "rumahl"}. This project is announced but has no package yet. ${app.availableAt ? `Planned for ${releaseDateLabel(app.availableAt)}.` : availabilityLabel(null, app.availabilityNote)}` : "The package signature proves publisher identity and integrity. It does not prove that the app is safe, reviewed or supported."}</p></div>
          </div>
        </aside>
      </div>

      <section className="store-report-strip">
        <div>
          <strong>Something wrong with this app?</strong>
          <p>Report a misleading app, a policy problem or an install that does not work.</p>
        </div>
        <ReportDialog app={app} />
      </section>

      {related.length ? <section className="store-related">
        <div className="store-section-head"><div><span className="store-eyebrow">More</span><h2>Related apps</h2></div><Link href="/apps" className="store-section-link">See all <span aria-hidden="true">→</span></Link></div>
        <div className="store-app-list-grid">{related.map((entry) => <AppListCard key={entry.id} app={entry} />)}</div>
      </section> : null}
    </article>
  </>;
}

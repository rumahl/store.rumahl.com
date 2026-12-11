import type {Metadata} from "next";
import Link from "next/link";
import {notFound, redirect} from "next/navigation";
import {ServiceConsumers} from "@/components/ServiceConsumers";
import {getCatalog} from "@/lib/catalog";
import {serviceEntries, serviceEntry} from "@/lib/services";
import type {StoreServiceUsage} from "@/lib/services";

export const dynamic = "force-dynamic";

export async function generateMetadata({params}: {params: Promise<{kind: string}>}): Promise<Metadata> {
  const {kind} = await params;
  const entry = serviceEntry(await getCatalog(), decodeURIComponent(kind));
  return entry
    ? {title: `${entry.name} service`, description: entry.summary}
    : {title: "Service not found"};
}

function isolationLabel(entry: StoreServiceUsage): string {
  if (entry.isolation === "database") return "Database per app";
  if (entry.isolation === "keyspace") return "Keyspace per app";
  return "Provider managed";
}

function isolationText(entry: StoreServiceUsage): string {
  if (entry.isolation === "database") return "Each app gets its own database and credentials inside one instance.";
  if (entry.isolation === "keyspace") return "Each app gets its own keyspace inside one cache instance.";
  return "The provider keeps each app's data separate.";
}

export default async function ServiceDetailPage({params}: {params: Promise<{kind: string}>}) {
  const {kind} = await params;
  const catalog = await getCatalog();
  const entry = serviceEntry(catalog, decodeURIComponent(kind));
  if (!entry) notFound();
  // A published provider is an app, so its own page carries the real version,
  // releases and install action. Only providers that ship inside apps keep a
  // separate service page.
  if (entry.provider) redirect(`/apps/${encodeURIComponent(entry.provider.id)}`);

  return <article className="store-detail store-detail--app store-detail--listing" data-tone="violet">
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/services">Services</Link><span>/</span><span>{entry.name}</span>
    </nav>

    <header className="store-app-head store-app-head--artwork">
      <img className="store-app-head__wash" src={entry.logo} alt="" />
      <div className="store-app-head__identity">
        <span className="store-app-icon store-app-icon--xl store-service-icon"><img src={entry.logo} alt="" /></span>
        <div className="store-app-head__copy">
          <div className="store-app-head__eyebrow">
            <span>Service</span>
            <span>·</span>
            <span>Bundled with apps</span>
          </div>
          <h1>{entry.name}</h1>
          <p className="store-app-head__tagline">{entry.summary}</p>
        </div>
        <div className="store-app-head__actions">
          <Link href="/apps?category=Services" className="rwds-button" data-variant="secondary">Browse apps</Link>
        </div>
      </div>
    </header>

    <dl className="store-app-metadata" aria-label="Service information">
      <div><dt>Version</dt><dd>Bundled</dd></div>
      <div><dt>Category</dt><dd><Link href="/apps?category=Services">Services</Link></dd></div>
      <div><dt>Runtime</dt><dd>Container service</dd></div>
      <div><dt>Used by</dt><dd>{entry.apps.length === 1 ? "1 app" : `${entry.apps.length} apps`}</dd></div>
      <div><dt>Isolation</dt><dd>{isolationLabel(entry)}</dd></div>
      <div><dt>Project</dt><dd><a href={entry.projectUrl} target="_blank" rel="noreferrer noopener">Open project ↗</a></dd></div>
    </dl>

    <section className="store-app-gallery" aria-label="No screenshots">
      <div className="store-app-gallery__fallback">
        <span className="store-app-icon store-app-icon--lg store-service-icon"><img src={entry.logo} alt="" /></span>
        <span>{entry.name}</span>
        <small>Bundled with the apps that use {entry.name}.</small>
      </div>
    </section>

    <div className="store-app-body">
      <div className="store-app-body__main">
        <section className="store-app-section">
          <span className="store-eyebrow">About this service</span>
          <h2>{entry.name} as a shared service</h2>
          <p>
            {`${entry.name} is used by the apps below. It is currently installed privately by each app because no standalone provider package is published yet.`}
          </p>
          <p>{isolationText(entry)}</p>
        </section>

        <ServiceConsumers entry={entry} />
      </div>

      <aside className="store-app-body__aside">
        <div className="store-app-details">
          <span className="store-eyebrow">Service details</span>
          <dl>
            <div><dt>Provider</dt><dd>Bundled</dd></div>
            <div><dt>User choice</dt><dd>Ask at install</dd></div>
            <div><dt>Default</dt><dd>Shared when available</dd></div>
            <div><dt>Opt out</dt><dd>Per service in the app manifest</dd></div>
            <div><dt>App data</dt><dd>{isolationLabel(entry)}</dd></div>
          </dl>
        </div>

        <div className="store-trust">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 8.5-4-1-7-4.1-7-8.5V6Z" /><path d="m9 12 2 2 4-4" /></svg>
          <div><strong>Signed, not certified</strong><p>The provider package proves publisher identity and integrity. It does not prove that the service is safe, reviewed or supported.</p></div>
        </div>

      </aside>
    </div>
  </article>;
}

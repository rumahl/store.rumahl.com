import type {Metadata} from "next";
import Link from "next/link";
import {CategoryIcon} from "@/components/CategoryIcon";
import {ServiceCard} from "@/components/ServiceCard";
import {getCatalog} from "@/lib/catalog";
import {serviceEntries} from "@/lib/services";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description: "Shared databases, caches and other container services for rumahl OS. Install once and let compatible apps use them.",
};

export default async function ServicesPage() {
  const catalog = await getCatalog();
  const services = serviceEntries(catalog);
  const installable = services.filter((entry) => entry.provider);
  const bundled = services.filter((entry) => !entry.provider);

  return <div className="store-catalog">
    <header className="store-catalog-head">
      <h1>Services<span>.</span></h1>
      <p className="store-catalog-lead">
        Databases, caches and message brokers that more than one app can use. Install a service once and
        compatible apps create their own isolated database or keyspace inside it.
      </p>
      <div className="store-page-actions">
        <span className="store-category-chip" data-tone="violet">{services.length} {services.length === 1 ? "service" : "services"}</span>
        <span className="store-category-chip">{installable.length} installable</span>
        <Link href="/apps" className="rwds-button" data-variant="secondary">All apps</Link>
      </div>
    </header>

    <div className="store-results-bar">
      <p className="store-result-note">
        {services.length} shared {services.length === 1 ? "service" : "services"}
      </p>
      <div className="store-results-controls">
        <nav className="store-sort" aria-label="Service availability">
          <Link href="/services" aria-current="true">All</Link>
          <Link href="/apps?category=Services">App listings</Link>
        </nav>
      </div>
    </div>

    <div className="store-catalog-groups">
      {installable.length
        ? <section data-wide="true">
            <h2><span className="store-catalog-category-title" data-tone="violet"><span><CategoryIcon category="Services" /></span>Available as a service</span></h2>
            <div className="store-app-list-grid">{installable.map((entry) => <ServiceCard key={entry.kind} entry={entry} />)}</div>
          </section>
        : null}
      {bundled.length
        ? <section data-wide="true">
            <h2><span className="store-catalog-category-title" data-tone="violet"><span><CategoryIcon category="Services" /></span>Bundled only</span></h2>
            <p className="store-section-lead">
              These services currently ship only inside the apps that use them. A standalone provider can be added later.
            </p>
            <div className="store-app-list-grid">{bundled.map((entry) => <ServiceCard key={entry.kind} entry={entry} />)}</div>
          </section>
        : null}
      {!services.length
        ? <section data-wide="true" className="store-empty-state">
            <h2>No shared services yet</h2>
            <p>Apps that declare a known database or cache service will appear here.</p>
          </section>
        : null}
    </div>

    <section className="store-service-explainer">
      <div>
        <span className="store-eyebrow">How sharing works</span>
        <h2>One install, separate data</h2>
      </div>
      <div className="store-service-explainer__points">
        <div>
          <strong>You choose per app</strong>
          <p>When an app supports sharing, its install asks whether to use an existing service or keep a private copy.</p>
        </div>
        <div>
          <strong>Apps stay isolated</strong>
          <p>A shared database gives every app its own database and credentials. A shared cache gives every app its own keyspace.</p>
        </div>
        <div>
          <strong>Apps can opt out</strong>
          <p>Apps that need a custom image, extension or pinned fork declare the service as dedicated and always install their own copy.</p>
        </div>
      </div>
    </section>
  </div>;
}

"use client";

import Link from "next/link";
import {useEffect, useId, useRef, useState} from "react";
import {AppIcon} from "@/components/AppIcon";
import {ArrowIcon} from "@/components/ArrowIcon";
import {serviceFact} from "@/lib/service-catalog";
import type {StoreApp, StoreAppService} from "@/lib/types";

function repositoryOf(image: string): string {
  return image.split("@")[0] ?? image;
}

function roleFor(service: StoreAppService): string {
  const id = service.id.toLocaleLowerCase();
  const image = service.image.toLocaleLowerCase();
  if (id === "main" || id === "app") return "App";
  if (id.includes("database") || id === "db" || image.includes("postgres") || image.includes("mysql") || image.includes("mariadb")) {
    return "Database";
  }
  if (id.includes("cache") || id.includes("redis") || id.includes("valkey") || image.includes("redis") || image.includes("valkey")) {
    return "Cache";
  }
  if (id.includes("worker")) return "Worker";
  if (id.includes("machine") || id.includes("ml") || id.includes("inference")) return "Machine learning";
  return "Service";
}

function fallbackName(service: StoreAppService): string {
  return service.id.replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toLocaleUpperCase());
}

interface ServiceView {
  id: string;
  kind: string | null;
  role: string;
  name: string;
  summary: string;
  projectUrl: string | null;
  logo: string | null;
  appIcon: boolean;
  shareable: boolean;
  image: string;
  requirement: string | null;
  dependsOn: string[];
}

function ContainerGlyph() {
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 7.5h17v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11Z" />
    <path d="M3.5 7.5 6 4h12l2.5 3.5M8 12h8M8 16h5" />
  </svg>;
}

function viewFor(service: StoreAppService, app: StoreApp, services: readonly StoreAppService[]): ServiceView {
  const isApp = service.id === "main" || service.id === "app";
  const fact = isApp ? null : serviceFact(service);
  const byId = new Map(services.map((entry) => [entry.id, entry]));
  const dependencies = (service.dependsOn ?? []).map((id) => {
    const dependency = byId.get(id);
    if (!dependency) return id;
    const dependencyFact = id === "main" || id === "app" ? null : serviceFact(dependency);
    return dependencyFact?.name ?? (id === "main" || id === "app" ? app.title : fallbackName(dependency));
  });

  const kind = fact?.kind ?? service.kind ?? null;
  return {
    id: service.id,
    kind,
    role: roleFor(service),
    name: isApp ? app.title : fact?.name ?? fallbackName(service),
    summary: isApp
      ? app.summary || "The app's runtime container."
      : fact?.summary ?? `Supporting container used by ${app.title}.`,
    projectUrl: isApp ? app.sourceUrl : fact?.projectUrl ?? null,
    logo: fact?.logo ?? null,
    appIcon: isApp,
    shareable: !isApp && fact !== null && service.shareable !== false,
    image: service.image,
    requirement: service.fixedVersion
      ? `Exactly ${service.fixedVersion}`
      : service.minVersion
        ? `${service.minVersion} or newer`
        : null,
    dependsOn: dependencies,
  };
}

export function RuntimeServices({app}: {app: StoreApp}) {
  const services = app.services ?? [];
  const [selected, setSelected] = useState<ServiceView | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    else if (!selected && dialog.open) dialog.close();
  }, [selected]);

  if (app.runtime !== "container" || services.length === 0) return null;

  const views = services.map((service) => viewFor(service, app, services));
  const supporting = views.filter((view) => view.role !== "App");
  const close = () => setSelected(null);

  return <section className="store-app-section store-runtime-services" aria-labelledby="runtime-services-title">
    <div className="store-section-head-inline">
      <h2 id="runtime-services-title">What it installs</h2>
      <span className="store-service-count">{views.length === 1 ? "1 container" : `${views.length} containers`}</span>
    </div>
    <p className="store-section-lead">
      {supporting.length === 0
        ? "The app runs in one container on this device."
        : `Includes ${supporting.length} supporting ${supporting.length === 1 ? "container" : "containers"} alongside the app container.`}
    </p>
    <div className="store-service-grid">
      {views.map((view) => <button
        type="button"
        className="store-service-card"
        key={view.id}
        onClick={(event) => { triggerRef.current = event.currentTarget; setSelected(view); }}
        aria-haspopup="dialog"
      >
        <span className="store-service-card__logo">
          {view.appIcon
            ? <AppIcon app={app} size="sm" />
            : view.logo
              ? <img src={view.logo} alt="" loading="lazy" />
              : <ContainerGlyph />}
        </span>
        <span className="store-service-card__body">
          <span className="store-service-card__eyebrow">
            <span className="store-service-card__role">{view.role}</span>
            {view.role !== "App"
              ? <span className="store-service-card__sharing" data-shareable={view.shareable}>
                  {view.shareable ? "Shareable" : "Dedicated"}
                </span>
              : null}
          </span>
          <strong>{view.name}</strong>
          <code title={view.image}>{repositoryOf(view.image)}</code>
          {view.dependsOn.length ? <small>Starts after {view.dependsOn.join(", ")}</small> : null}
        </span>
        <span className="store-service-card__more" aria-hidden="true"><ArrowIcon /></span>
      </button>)}
    </div>

    <dialog
      ref={dialogRef}
      className="rwds-dialog store-service-dialog"
      aria-labelledby={titleId}
      onClose={() => { setSelected(null); triggerRef.current?.focus(); }}
      onClick={(event) => { if (event.target === dialogRef.current) close(); }}
    >
      {selected ? <div className="rwds-dialog__panel">
        <header className="rwds-dialog__head">
          <div className="store-service-dialog__identity">
            <span className="store-service-card__logo store-service-dialog__logo">
              {selected.appIcon
                ? <AppIcon app={app} size="md" />
                : selected.logo
                  ? <img src={selected.logo} alt="" />
                  : <ContainerGlyph />}
            </span>
            <div>
              <span className="store-eyebrow">{selected.role}</span>
              <h2 id={titleId}>{selected.name}</h2>
            </div>
          </div>
          <button type="button" className="rwds-dialog__close" onClick={close} aria-label="Close">×</button>
        </header>

        <p className="store-service-dialog__summary">{selected.summary}</p>
        <dl className="store-service-dialog__facts">
          <div><dt>Used by</dt><dd>{app.title}</dd></div>
          <div><dt>Container image</dt><dd><code title={selected.image}>{repositoryOf(selected.image)}</code></dd></div>
          {selected.role !== "App"
            ? <div><dt>Sharing</dt><dd>{selected.shareable ? "Can be shared across apps" : "Stays private to this app"}</dd></div>
            : null}
          {selected.requirement ? <div><dt>Provider version</dt><dd>{selected.requirement}</dd></div> : null}
          {selected.dependsOn.length ? <div><dt>Starts after</dt><dd>{selected.dependsOn.join(", ")}</dd></div> : null}
        </dl>

        <div className="store-service-dialog__actions">
          {selected.kind
            ? <Link className="rwds-button" data-variant="secondary" href={`/services/${selected.kind}`}>Service details <ArrowIcon /></Link>
            : null}
          {selected.projectUrl
            ? <a className="rwds-button" data-variant="secondary" href={selected.projectUrl} target="_blank" rel="noreferrer noopener">Open project <ArrowIcon /></a>
            : null}
          <button type="button" className="rwds-button" data-variant="primary" onClick={close}>Close</button>
        </div>
      </div> : null}
    </dialog>
  </section>;
}

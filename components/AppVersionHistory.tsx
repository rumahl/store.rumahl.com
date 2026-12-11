"use client";

import {useEffect, useId, useRef, useState} from "react";
import type {StoreApp, StoreAppRelease} from "@/lib/types";
import {InstallDialog} from "@/components/InstallDialog";
import {ReleaseNotes} from "@/components/ReleaseNotes";

const releaseDate = new Intl.DateTimeFormat("en", {dateStyle: "medium", timeZone: "UTC"});
const PREVIEW_COUNT = 1;

export function AppVersionHistory({app, projectUrl}: {app: StoreApp; projectUrl: string}) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // An upcoming release has no package and no known version yet.
  if (app.showcase) return null;
  const history = app.versionHistory ?? [];
  const current = history.find((release) => release.version === app.version);
  const releases: StoreAppRelease[] = [
    {
      version: app.version,
      releaseNotes: app.releaseNotes || current?.releaseNotes || "",
      publishedAt: current?.publishedAt,
      packageUrl: current?.packageUrl ?? app.packageUrl,
      signed: current?.signed ?? app.signed,
      ...(current?.security ? {security: current.security} : {}),
      ...(current?.line ? {line: current.line} : {}),
      ...(current?.channel ? {channel: current.channel} : {}),
    },
    ...history.filter((release) => release.version !== app.version),
  ];
  const preview = releases.slice(0, PREVIEW_COUNT);
  const lines = (app.releaseLines ?? []).filter((line) => line.maintained !== false);
  const showLines = lines.length > 1 || lines.some((line) => line.channel !== "stable" || line.status !== "active");

  const row = (release: StoreAppRelease, index: number) => <li key={release.version}>
    <div className="store-release-entry__heading">
      <strong>{/^v\d/i.test(release.version) ? release.version : `v${release.version}`}</strong>
      {index === 0 ? <span className="store-release-entry__current">Current</span> : <span className="store-release-entry__archived">Archived</span>}
      {release.line && (showLines || (release.channel && release.channel !== "stable"))
        ? <span className="store-release-entry__line">{release.channel && release.channel !== "stable" ? `${release.channel} · ` : ""}{release.line}</span>
        : null}
      {release.security
        ? <span
            className="store-release-entry__security"
            data-severity={release.security.severity ?? "medium"}
            title={release.security.advisory ? `Security advisory ${release.security.advisory}` : "Security patch"}
          >Security patch</span>
        : null}
      {release.publishedAt ? <time dateTime={release.publishedAt}>{releaseDate.format(new Date(release.publishedAt))}</time> : null}
    </div>
    {release.security?.summary || release.security?.advisory
      ? <p className="store-release-entry__security-note">
          {release.security.summary}
          {release.security.summary && release.security.advisory ? " " : null}
          {release.security.advisory ? <code>{release.security.advisory}</code> : null}
        </p>
      : null}
    {release.releaseNotes.trim()
      ? <ReleaseNotes source={release.releaseNotes} />
      : <p>No release notes were supplied.</p>}
    <div className="store-release-entry__actions">
      {release.packageUrl
        ? <a className="store-release-entry__download" href={release.packageUrl} download={`${app.id}-${release.version}.package.json`} rel="noreferrer">Download package</a>
        : <span className="store-release-entry__unavailable">Package not archived</span>}
      <InstallDialog
        appId={app.id}
        appTitle={app.title}
        version={release.version}
        label={`Install v${release.version}`}
        variant="secondary"
        size="sm"
      />
    </div>
  </li>;

  return <>
    {showLines ? <section className="store-app-section store-release-lines" aria-labelledby="release-lines">
      <h2 id="release-lines">Release lines</h2>
      <p>This app is maintained in more than one line. Choosing a line keeps it for automatic updates; a move to another line is offered as a major upgrade and needs a confirmation.</p>
      <ul className="store-release-line-list">
        {lines.map((line) => <li className="store-release-line" key={`${line.id}:${line.channel}`}>
          <div className="store-release-line__head">
            <strong>{line.label}</strong>
            {line.channel !== "stable" ? <span className="store-release-line__channel">{line.channel}</span> : null}
            {line.status === "lts" ? <span className="store-release-line__status" data-status="lts">LTS</span> : null}
            {line.status === "eol" ? <span className="store-release-line__status" data-status="eol">End of life</span> : null}
            {line.recommended ? <span className="store-release-entry__current">Recommended</span> : null}
            {line.security ? <span className="store-release-entry__security" data-severity={line.security.severity ?? "medium"} title={line.security.advisory ? `Security advisory ${line.security.advisory}` : "Security patch"}>Security patch</span> : null}
          </div>
          <p>
            Version <strong>{line.version}</strong>
            {line.publishedAt ? <> · <time dateTime={line.publishedAt}>{releaseDate.format(new Date(line.publishedAt))}</time></> : null}
            {line.until ? <> · maintained until {releaseDate.format(new Date(line.until))}</> : null}
          </p>
          {line.security?.summary ? <p className="store-release-entry__security-note">{line.security.summary}</p> : null}
          <div className="store-release-entry__actions">
            {line.packageUrl ? <a className="store-release-entry__download" href={line.packageUrl} download={`${app.id}-${line.version}.package.json`} rel="noreferrer">Download package</a> : null}
            <InstallDialog appId={app.id} appTitle={app.title} version={line.version} signed={app.signed} label={`Install ${line.version}`} variant="secondary" size="sm" />
          </div>
        </li>)}
      </ul>
    </section> : null}
    <section className="store-app-section store-version-history" aria-labelledby="version-history">
    <h2 id="version-history">Version history</h2>
    {releases.length ? <>
      <ol>{preview.map(row)}</ol>
      {releases.length > preview.length
        ? <button type="button" className="rwds-button store-version-history__more" data-variant="secondary" data-size="sm" onClick={() => setOpen(true)}>
          Show all {releases.length} versions
        </button>
        : null}
      <dialog
        ref={dialogRef}
        className="rwds-dialog store-version-dialog"
        aria-labelledby={`${titleId}-title`}
        onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === dialogRef.current) setOpen(false); }}
      >
        <div className="rwds-dialog__panel">
          <header className="rwds-dialog__head">
            <div>
              <span className="store-eyebrow">rumahl Store</span>
              <h2 id={`${titleId}-title`}>{app.title} versions</h2>
            </div>
            <button type="button" className="rwds-dialog__close" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </header>
          <div className="rwds-dialog__body">
            <p className="store-version-dialog__lead">Every signed package stays available. Installing another version keeps the app&apos;s private data; the OS asks for the usual install consent.</p>
            <ol className="store-version-dialog__list">{releases.map(row)}</ol>
          </div>
        </div>
      </dialog>
    </> : <>
      {app.releaseNotes ? <ReleaseNotes source={app.releaseNotes} /> : null}
      <p>See the <a href={projectUrl} rel="noreferrer">project website</a> for releases.</p>
    </>}
    </section>
  </>;
}

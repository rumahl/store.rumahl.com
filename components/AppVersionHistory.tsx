"use client";

import {useEffect, useId, useMemo, useRef, useState} from "react";
import type {StoreApp, StoreAppRelease} from "@/lib/types";
import {InstallDialog} from "@/components/InstallDialog";
import {ReleaseNotes} from "@/components/ReleaseNotes";

const releaseDate = new Intl.DateTimeFormat("en", {dateStyle: "medium", timeZone: "UTC"});
const PREVIEW_COUNT = 1;

/** Calendar versions share a year.month line; everything else uses its major. */
function versionLine(version: string): string {
  const parts = version.replace(/^v/i, "").split(/[.+-]/);
  const major = Number.parseInt(parts[0] ?? "0", 10) || 0;
  if (parts.length >= 2 && major >= 2000) {
    return `${major}.${Number.parseInt(parts[1] ?? "0", 10) || 0}`;
  }
  return String(major);
}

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

  const [versionQuery, setVersionQuery] = useState("");
  const [lineFilter, setLineFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState<"all" | "security" | "affected" | "current">("all");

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
      ...(current?.releaseNotesUrl ? {releaseNotesUrl: current.releaseNotesUrl} : {}),
      signed: current?.signed ?? app.signed,
      ...(current?.security ? {security: current.security} : {}),
      ...(current?.vulnerable ? {vulnerable: true} : {}),
      ...(current?.advisories ? {advisories: current.advisories} : {}),
      ...(current?.line ? {line: current.line} : {}),
      ...(current?.channel ? {channel: current.channel} : {}),
    },
    ...history.filter((release) => release.version !== app.version),
  ];
  // Backports on old lines can be newer than the recommended release. Sort the
  // dialog by the actual release date so those updates are not buried at the
  // bottom of a long version list.
  const newestFirst = [...releases].sort((left, right) =>
    (right.publishedAt ? Date.parse(right.publishedAt) : 0)
    - (left.publishedAt ? Date.parse(left.publishedAt) : 0));
  const preview = releases.slice(0, PREVIEW_COUNT);
  const lines = (app.releaseLines ?? []).filter((line) => line.maintained !== false);
  const showLines = lines.length > 1 || lines.some((line) => line.channel !== "stable" || line.status !== "active");
  const lineLabels = new Map((app.releaseLines ?? []).map((line) => [line.id, line.label]));
  const lineStatus = new Map((app.releaseLines ?? []).map((line) => [line.id, line.status]));
  const lineHeads = new Map((app.releaseLines ?? []).map((line) => [line.id, line.version]));
  const lineCounts = new Map<string, number>();
  for (const release of releases) {
    const line = release.line || versionLine(release.version);
    lineCounts.set(line, (lineCounts.get(line) ?? 0) + 1);
  }
  const lineOptions = [...lineCounts.entries()]
    .sort(([left], [right]) => right.localeCompare(left, "en", {numeric: true}))
    .map(([id, count]) => ({
      id,
      label: lineLabels.get(id) ?? (id.includes(".") ? id : `${id}.x`),
      count,
    }));
  const needle = versionQuery.trim().toLowerCase();
  const filteredReleases = newestFirst.filter((release) => {
    const line = release.line || versionLine(release.version);
    if (lineFilter !== "all" && line !== lineFilter) return false;
    if (kindFilter === "security" && !release.security) return false;
    if (kindFilter === "affected" && !release.vulnerable) return false;
    if (kindFilter === "current" && release.version !== app.version) return false;
    if (!needle) return true;
    const haystack = `${release.version} ${line} ${release.channel ?? ""} ${release.security?.advisory ?? ""} ${release.security?.summary ?? ""} ${release.releaseNotes}`.toLowerCase();
    return haystack.includes(needle);
  });

  const row = (release: StoreAppRelease) => <li key={release.version}>
    <div className="store-release-entry__heading">
      <strong>{/^v\d/i.test(release.version) ? release.version : `v${release.version}`}</strong>
      {(() => {
        const line = release.line || versionLine(release.version);
        const status = lineStatus.get(line);
        if (release.version === app.version) return <span className="store-release-entry__current">Current</span>;
        if (status === "eol" || status === "deprecated") {
          return <span className="store-release-entry__eol" title="This line no longer receives updates">End of life</span>;
        }
        if (lineHeads.get(line) === release.version) {
          return <span className="store-release-entry__maintained" title="Latest release of a maintained line">Maintained</span>;
        }
        return <span className="store-release-entry__older" title="Older release of a maintained line">Older</span>;
      })()}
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
      {release.vulnerable ? <span className="store-release-entry__vulnerable" title="Affected by a published security advisory">Affected</span> : null}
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
      ? <details className="store-release-entry__notes" open={release.version === app.version}>
          <summary>Release notes</summary>
          <ReleaseNotes source={release.releaseNotes} />
        </details>
      : <p className="store-release-entry__empty-notes">No release notes were supplied.</p>}
    {release.advisories?.length ? <div className="store-version-advisories">
      {release.advisories.map((advisory) => <p className="store-version-advisory" key={advisory.id}>
        <span data-severity={advisory.severity ?? "medium"}>{advisory.severity ?? "advisory"}</span>{" "}
        <code>{advisory.id}</code>
        {advisory.summary ? <> · {advisory.summary}</> : null}
        {advisory.fixed ? <> · fixed in v{advisory.fixed}</> : <> · no fixed release yet</>}
        {advisory.url ? <> · <a href={advisory.url} target="_blank" rel="noreferrer">Advisory ↗</a></> : null}
      </p>)}
    </div> : null}
    {release.releaseNotesUrl
      ? <a className="store-release-entry__notes-link" href={release.releaseNotesUrl} target="_blank" rel="noreferrer">Full release notes ↗</a>
      : null}
    <div className="store-release-entry__actions">
      {release.packageUrl
        ? <a className="store-release-entry__download" href={release.packageUrl} download={`${app.id}-${release.version}.package.json`} rel="noreferrer">Download package</a>
        : <span className="store-release-entry__unavailable">Package not archived</span>}
      <InstallDialog
        appId={app.id}
        appTitle={app.title}
        version={release.version}
        system={app.system}
        signed={release.signed ?? app.signed}
        label={`Install v${release.version}`}
        variant="secondary"
        size="sm"
      />
    </div>
  </li>;

  return <>
    {current?.vulnerable ? <aside className="store-warning" role="alert">
      <strong>This version is affected by a security advisory</strong>
      <p>
        {current.advisories?.map((advisory) => advisory.id).join(", ") || "A security advisory"}
        {current.advisories?.some((advisory) => advisory.fixed)
          ? ` — update to v${current.advisories.find((advisory) => advisory.fixed)?.fixed}.`
          : " — no fixed release is known yet."}
      </p>
    </aside> : null}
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
          {open ? <div className="rwds-dialog__body">
            <p className="store-version-dialog__lead">Every signed package stays available, newest release first — including backports on older lines. Installing another version keeps the app&apos;s private data; the OS asks for the usual install consent.</p>
            <div className="store-version-filters">
              <label className="store-version-filter store-version-filter--search">
                <span>Search versions</span>
                <input
                  type="search"
                  value={versionQuery}
                  onChange={(event) => setVersionQuery(event.target.value)}
                  placeholder="Version, line or advisory"
                />
              </label>
              <label className="store-version-filter">
                <span>Line</span>
                <select value={lineFilter} onChange={(event) => setLineFilter(event.target.value)}>
                  <option value="all">All lines ({releases.length})</option>
                  {lineOptions.map((line) => <option key={line.id} value={line.id}>{line.label} ({line.count})</option>)}
                </select>
              </label>
              <label className="store-version-filter">
                <span>Show</span>
                <select value={kindFilter} onChange={(event) => setKindFilter(event.target.value as typeof kindFilter)}>
                  <option value="all">All versions</option>
                  <option value="security">Security patches</option>
                  <option value="affected">Affected versions</option>
                  <option value="current">Current only</option>
                </select>
              </label>
            </div>
            {filteredReleases.length
              ? <ol className="store-version-dialog__list">{filteredReleases.map(row)}</ol>
              : <p className="store-version-dialog__empty">No versions match these filters.</p>}
          </div> : null}
        </div>
      </dialog>
    </> : <>
      {app.releaseNotes ? <ReleaseNotes source={app.releaseNotes} /> : null}
      <p>See the <a href={projectUrl} rel="noreferrer">project website</a> for releases.</p>
    </>}
    </section>
  </>;
}

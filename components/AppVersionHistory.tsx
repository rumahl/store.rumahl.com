import type {StoreApp, StoreAppRelease} from "@/lib/types";
import {InstallDialog} from "@/components/InstallDialog";

const releaseDate = new Intl.DateTimeFormat("en", {dateStyle: "medium", timeZone: "UTC"});

export function AppVersionHistory({app, projectUrl}: {app: StoreApp; projectUrl: string}) {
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
    },
    ...history.filter((release) => release.version !== app.version),
  ];

  return <section className="store-app-section store-version-history" aria-labelledby="version-history">
    <h2 id="version-history">Version history</h2>
    {releases.length ? <ol>
      {releases.map((release, index) => <li key={release.version}>
        <div className="store-release-entry__heading">
          <strong>{/^v\d/i.test(release.version) ? release.version : `v${release.version}`}</strong>
          {index === 0 ? <span className="store-release-entry__current">Current</span> : null}
          {release.publishedAt ? <time dateTime={release.publishedAt}>{releaseDate.format(new Date(release.publishedAt))}</time> : null}
        </div>
        <p>{release.releaseNotes || "No release notes were supplied."}</p>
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
      </li>)}
    </ol> : <>
      {app.releaseNotes ? <p>{app.releaseNotes}</p> : null}
      <p>See the <a href={projectUrl} rel="noreferrer">project website</a> for releases.</p>
    </>}
  </section>;
}

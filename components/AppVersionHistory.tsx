import type {StoreApp} from "@/lib/types";

const releaseDate = new Intl.DateTimeFormat("en", {dateStyle: "medium", timeZone: "UTC"});

export function AppVersionHistory({app, projectUrl}: {app: StoreApp; projectUrl: string}) {
  // An upcoming release has no package and no known version yet.
  if (app.showcase) return null;
  const history = app.versionHistory ?? [];
  const current = history.find((release) => release.version === app.version);
  const releases = app.showcase
    ? history
    : [
      {version: app.version, releaseNotes: app.releaseNotes || current?.releaseNotes || "", publishedAt: current?.publishedAt},
      ...history.filter((release) => release.version !== app.version),
    ];

  return <section className="store-app-section store-version-history" aria-labelledby="version-history">
    <h2 id="version-history">Version history</h2>
    {releases.length ? <ol>
      {releases.map((release, index) => <li key={release.version}>
        <div className="store-release-entry__heading">
          <strong>{/^v\d/i.test(release.version) ? release.version : `v${release.version}`}</strong>
          {index === 0 && !app.showcase ? <span className="store-release-entry__current">Current</span> : null}
          {release.publishedAt ? <time dateTime={release.publishedAt}>{releaseDate.format(new Date(release.publishedAt))}</time> : null}
        </div>
        <p>{release.releaseNotes || "No release notes were supplied."}</p>
      </li>)}
    </ol> : <>
      {app.releaseNotes ? <p>{app.releaseNotes}</p> : null}
      <p>See the <a href={projectUrl} rel="noreferrer">project website</a> for releases.</p>
    </>}
  </section>;
}

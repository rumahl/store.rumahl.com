import {AppListCard} from "@/components/AppListCard";
import type {StoreServiceUsage} from "@/lib/services";

export function ServiceConsumers({entry}: {entry: StoreServiceUsage}) {
  if (!entry.apps.length) return null;
  return <section className="store-app-section">
    <div className="store-section-head-inline">
      <h2>Used by</h2>
      <span className="store-service-count">{entry.apps.length === 1 ? "1 app" : `${entry.apps.length} apps`}</span>
    </div>
    <p className="store-section-lead">
      These apps can use this service instead of installing a private copy, depending on the choice you make when installing them.
    </p>
    <div className="store-app-list-grid">
      {entry.apps.map((app) => <AppListCard key={app.id} app={app} />)}
    </div>
    {entry.dedicatedApps.length
      ? <p className="store-service-note">
          {entry.dedicatedApps.map((app) => app.title).join(", ")}
          {entry.dedicatedApps.length === 1 ? " ships" : " ship"} a private copy and cannot share this service.
        </p>
      : null}
  </section>;
}

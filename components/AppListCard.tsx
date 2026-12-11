import Link from "next/link";
import {AppIcon} from "@/components/AppIcon";
import {SignedBadge} from "@/components/SignedBadge";
import {VerifiedBadge} from "@/components/VerifiedBadge";
import type {StoreApp} from "@/lib/types";
import {availabilityLabel} from "@/lib/upcoming";

export function AppListCard({app}: {app: StoreApp}) {
  const containerCount = app.services?.length ?? 0;
  return <Link href={`/apps/${encodeURIComponent(app.id)}`} className="store-app-list-card" data-app-accent>
    <AppIcon app={app} size="lg" />
    <span className="store-app-list-card__body">
      <span className="store-app-list-card__title"><strong>{app.title}</strong>{app.system ? <span className="store-system-badge">{app.system === "service" ? "System service" : "System app"}</span> : null}{app.developerVerified ? <VerifiedBadge compact /> : null}{app.signed && !app.showcase ? <SignedBadge signed compact /> : app.system ? <SignedBadge signed={false} compact /> : null}</span>
      <span className="store-app-list-card__summary">{app.summary || app.categories[0] || "App for rumahl OS"}</span>
      {app.showcase ? <span className="store-app-list-card__availability">Upcoming release · {availabilityLabel(app.availableAt, app.availabilityNote)}</span> : null}
      {!app.showcase && app.service
        ? <span className="store-app-list-card__services">Shared service · {app.service.isolation === "database" ? "database per app" : "keyspace per app"}</span>
        : !app.showcase && app.runtime === "container" && containerCount > 1
          ? <span className="store-app-list-card__services">{containerCount} containers</span>
          : null}
    </span>
    <span className="store-app-list-card__action" aria-hidden="true">View</span>
  </Link>;
}

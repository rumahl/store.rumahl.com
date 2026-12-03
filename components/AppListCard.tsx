import Link from "next/link";
import {AppIcon} from "@/components/AppIcon";
import {SignedBadge} from "@/components/SignedBadge";
import {VerifiedBadge} from "@/components/VerifiedBadge";
import type {StoreApp} from "@/lib/types";
import {availabilityLabel} from "@/lib/upcoming";

export function AppListCard({app}: {app: StoreApp}) {
  return <Link href={`/apps/${encodeURIComponent(app.id)}`} className="store-app-list-card" data-app-accent>
    <AppIcon app={app} size="lg" />
    <span className="store-app-list-card__body">
      <span className="store-app-list-card__title"><strong>{app.title}</strong>{app.showcase ? <span className="store-upcoming-badge">Upcoming</span> : null}{app.developerVerified ? <VerifiedBadge compact /> : null}{app.signed && !app.showcase ? <SignedBadge signed compact /> : null}</span>
      <span className="store-app-list-card__summary">{app.summary || app.categories[0] || "App for rumahl OS"}</span>
      {app.showcase ? <span className="store-app-list-card__availability">{availabilityLabel(app.availableAt, app.availabilityNote)}</span> : null}
    </span>
    <span className="store-app-list-card__action" aria-hidden="true">View</span>
  </Link>;
}

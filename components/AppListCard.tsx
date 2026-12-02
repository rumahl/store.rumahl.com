import Link from "next/link";
import {AppIcon} from "@/components/AppIcon";
import {SignedBadge} from "@/components/SignedBadge";
import type {StoreApp} from "@/lib/types";

export function AppListCard({app}: {app: StoreApp}) {
  return <Link href={`/apps/${encodeURIComponent(app.id)}`} className="store-app-list-card" data-app-accent>
    <AppIcon app={app} size="lg" />
    <span className="store-app-list-card__body">
      <span className="store-app-list-card__title"><strong>{app.title}</strong>{app.signed && !app.showcase ? <SignedBadge signed compact /> : null}</span>
      <span className="store-app-list-card__summary">{app.summary || app.categories[0] || "App for rumahl OS"}</span>
    </span>
    <span className="store-app-list-card__action" aria-hidden="true">View</span>
  </Link>;
}

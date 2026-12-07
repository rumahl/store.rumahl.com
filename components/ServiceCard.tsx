import Link from "next/link";
import {SignedBadge} from "@/components/SignedBadge";
import type {StoreServiceUsage} from "@/lib/services";

export function ServiceCard({entry}: {entry: StoreServiceUsage}) {
  const usedBy = entry.apps.length;
  return <Link
    href={`/services/${encodeURIComponent(entry.kind)}`}
    className="store-app-list-card"
    data-tone="violet"
  >
    <span className="store-app-icon store-app-icon--lg store-service-icon"><img src={entry.logo} alt="" loading="lazy" /></span>
    <span className="store-app-list-card__body">
      <span className="store-app-list-card__title">
        <strong>{entry.name}</strong>
        {entry.provider?.signed ? <SignedBadge signed compact /> : null}
      </span>
      <span className="store-app-list-card__summary">{entry.summary}</span>
      <span className="store-app-list-card__services">
        {entry.provider ? "Shared service" : "Bundled with apps"}
        {usedBy ? ` · ${usedBy} ${usedBy === 1 ? "app" : "apps"}` : ""}
      </span>
    </span>
    <span className="store-app-list-card__action" aria-hidden="true">View</span>
  </Link>;
}

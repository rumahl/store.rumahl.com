import Link from "next/link";
import {AppIcon} from "@/components/AppIcon";
import {SignedBadge} from "@/components/SignedBadge";
import type {StoreServiceUsage} from "@/lib/services";

export function ServiceCard({entry}: {entry: StoreServiceUsage}) {
  const provider = entry.provider;
  const usedBy = entry.apps.length;
  // A published provider is the service: send the card straight to its app
  // page instead of a parallel service page with its own copy of the version.
  const href = provider
    ? `/apps/${encodeURIComponent(provider.id)}`
    : `/services/${encodeURIComponent(entry.kind)}`;
  return <Link
    href={href}
    className="store-app-list-card"
    data-tone="violet"
  >
    {provider
      ? <AppIcon app={provider} size="lg" />
      : <span className="store-app-icon store-app-icon--lg store-service-icon"><img src={entry.logo} alt="" loading="lazy" /></span>}
    <span className="store-app-list-card__body">
      <span className="store-app-list-card__title">
        <strong>{entry.name}</strong>
        {provider?.signed ? <SignedBadge signed compact /> : null}
      </span>
      <span className="store-app-list-card__summary">{entry.summary}</span>
      <span className="store-app-list-card__services">
        {provider
          ? `Shared service${provider.version ? ` · v${provider.version}` : ""}`
          : "Bundled with apps"}
        {usedBy ? ` · ${usedBy} ${usedBy === 1 ? "app" : "apps"}` : ""}
      </span>
    </span>
    <span className="store-app-list-card__action" aria-hidden="true">{provider ? "Open app" : "View"}</span>
  </Link>;
}

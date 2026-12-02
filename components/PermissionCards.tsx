import {PermissionCard} from "@/components/PermissionCard";

export function PermissionCards({permissions, runtime = "web"}: {permissions: readonly string[]; runtime?: string}) {
  if (!permissions.length) return null;
  return <section className="store-app-section" aria-labelledby="app-permissions">
    <div className="store-section-head-inline">
      <h2 id="app-permissions">Permissions</h2>
      <a className="store-section-link" href="/permissions">All permissions</a>
    </div>
    <p className="store-section-lead">What this app can ask the platform for, and what stays out of reach.</p>
    <div className="permission-grid">
      {permissions.map((id) => <PermissionCard key={id} id={id} runtime={runtime} />)}
    </div>
  </section>;
}

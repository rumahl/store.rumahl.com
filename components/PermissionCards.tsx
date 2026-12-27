import {PermissionCard} from "@/components/PermissionCard";

export function PermissionCards({permissions, runtime = "web"}: {permissions: readonly string[]; runtime?: string}) {
  if (!permissions.length) return null;
  return <section className="store-app-section" aria-labelledby="app-permissions">
    <h2 id="app-permissions">Permissions</h2>
    <p className="store-section-lead">Only the permissions this app declares are listed. The OS checks each one against the live installation on every call; the catalog explains the vocabulary.</p>
    <div className="permission-grid">
      {permissions.map((id) => <PermissionCard key={id} id={id} runtime={runtime} />)}
    </div>
  </section>;
}

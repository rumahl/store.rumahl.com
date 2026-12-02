import {permissionDetail} from "@/lib/permission-details";

export function PermissionCards({permissions}: {permissions: readonly string[]}) {
  if (!permissions.length) return null;
  return <section className="store-app-section" aria-labelledby="app-permissions">
    <h2 id="app-permissions">Permissions</h2>
    <p className="store-section-lead">What this app can ask the platform for, and what stays out of reach.</p>
    <div className="permission-grid">
      {permissions.map((id) => {
        const detail = permissionDetail(id);
        return <article className="permission-card" key={id}>
          <header className="permission-card__head">
            <strong>{detail.title}</strong>
            <code>{id}</code>
          </header>
          <p>{detail.summary}</p>
          <div className="permission-card__columns">
            <div>
              <span className="permission-card__label permission-card__label--can">Can</span>
              <ul>{detail.can.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <span className="permission-card__label permission-card__label--cannot">Cannot</span>
              <ul>{detail.cannot.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
        </article>;
      })}
    </div>
  </section>;
}

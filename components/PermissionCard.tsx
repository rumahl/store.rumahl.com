import {permissionDetail} from "@/lib/permission-details";

export function PermissionCard({id, runtime = "web"}: {id: string; runtime?: string}) {
  const detail = permissionDetail(id, runtime);
  return <article className="permission-card">
    <header className="permission-card__head">
      <strong>{detail.title}</strong>
      {detail.id !== detail.title ? <code>{detail.id}</code> : null}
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
}

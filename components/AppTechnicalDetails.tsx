import type {StoreApp} from "@/lib/types";
import {permissionLabel} from "@/lib/permissions";

export function AppTechnicalDetails({app}: {app: StoreApp}) {
  const details = [
    {label: "System requirements", values: app.systemRequirements},
    {label: "Permissions", values: app.permissions?.map(permissionLabel)},
    {label: "Supported architectures", values: app.supportedArchitectures},
    {label: "Dependencies", values: app.dependencies},
    {label: "License", values: app.license ? [app.license] : undefined},
    {label: "Integrations", values: app.integrations},
  ].flatMap(({label, values}) => values?.length ? [{label, values}] : []);

  if (!details.length) return null;
  return <section className="store-app-section" aria-labelledby="technical-details">
    <h2 id="technical-details">Technical details</h2>
    <dl className="store-technical-details">
      {details.map(({label, values}) => <div key={label}>
        <dt>{label}</dt>
        <dd>{values.length === 1
          ? values[0]
          : <ul>{values.map((value) => <li key={value}>{value}</li>)}</ul>}
        </dd>
      </div>)}
    </dl>
  </section>;
}

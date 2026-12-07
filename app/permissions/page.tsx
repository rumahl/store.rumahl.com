import type {Metadata} from "next";
import Link from "next/link";
import {PermissionCard} from "@/components/PermissionCard";
import {PLATFORM_PERMISSION_COUNT} from "@/lib/permission-details";

export const metadata: Metadata = {
  title: "Permissions — rumahl store",
  description: "Every permission an app can request on rumahl OS, what it allows and what stays out of reach.",
};

const NETWORK = [
  {
    id: "com.rumahl.os.network",
    title: "Network access",
    web: "Brokered HTTP(S) to public and private origins you approve. The app never gets a socket.",
    container: "Bridge network with LAN and internet access.",
  },
  {
    id: "com.rumahl.os.network.internet",
    title: "Internet only",
    web: "Public origins only. Private addresses are refused after every DNS resolution.",
    container: "LAN, link-local and multicast destinations are dropped by the host firewall.",
  },
  {
    id: "com.rumahl.os.network.local",
    title: "Local network only",
    web: "Private origins only. Public addresses are refused after every DNS resolution.",
    container: "Public internet destinations are dropped by the host firewall.",
  },
];

const GROUPS = [
  {
    id: "files",
    title: "Files",
    lead: "Filesystem access is only ever granted for files you pick. There is no folder-wide or home-directory grant.",
    permissions: ["rumahl.files.read", "rumahl.files.write"],
  },
  {
    id: "apps",
    title: "Apps & windows",
    lead: "Listing the apps you can launch, opening one, controlling its own window and calling capabilities it declared.",
    permissions: ["rumahl.apps.launch", "com.rumahl.os.apps", "com.rumahl.os.window", "com.rumahl.os.capabilities"],
  },
  {
    id: "clipboard",
    title: "Clipboard",
    lead: "Plain text only, while the app is in front. The browser keeps its own permission prompt.",
    permissions: ["com.rumahl.os.clipboard"],
  },
  {
    id: "pets",
    title: "Pets",
    lead: "The optional companion surface. An app must declare this explicitly; it is never part of a legacy capability list.",
    permissions: ["com.rumahl.pets.interact"],
  },
  {
    id: "data",
    title: "App data",
    lead: "Configuration, secrets and the app's own storage usage stay bound to one installation and never become readable cross-app state.",
    permissions: ["com.rumahl.os.settings", "com.rumahl.os.storage"],
  },
  {
    id: "alerts",
    title: "Notifications & warnings",
    lead: "Notifications and weather warnings carry the app's own source identity. Emergency warnings need the extra permission.",
    permissions: ["com.rumahl.os.notification", "com.rumahl.os.warnings", "com.rumahl.os.emergency"],
  },
  {
    id: "device",
    title: "Appearance & device",
    lead: "Read-only values exposed by the platform. An app cannot change the shell theme or read personal media.",
    permissions: ["com.rumahl.os.theme", "com.rumahl.os.info"],
  },
];

const TOTAL = PLATFORM_PERMISSION_COUNT;

export default function PermissionsPage() {
  return <div className="store-catalog">
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>Permissions</span>
    </nav>

    <header className="store-catalog-head">
      <h1>Permissions<span>.</span></h1>
      <p className="store-catalog-lead">
        Every permission an app can request, in plain language. A permission is a request, not a grant.
        The signed manifest declares it; the OS checks the live installation, account and session on every call.
      </p>
      <p className="permission-count"><strong>{TOTAL}</strong> platform permissions · <strong>{NETWORK.length}</strong> network scopes.</p>
      <nav className="permission-jump" aria-label="Permission groups">
        <a href="#network">Network</a>
        {GROUPS.map((group) => <a key={group.id} href={`#${group.id}`}>{group.title}</a>)}
      </nav>
    </header>

    <div className="store-catalog-groups">
      <section data-wide="true" id="network" className="store-app-section permission-section" aria-labelledby="network-title">
        <div className="permission-section__head">
          <h2 id="network-title">Network</h2>
          <span className="permission-section__count">3 scopes</span>
        </div>
        <p className="permission-section__lead">The same scope means a brokered origin list for a web app and a firewall-bounded bridge for a container. Without a network permission the app has no outbound route at all.</p>
        <div className="permission-matrix-wrap">
          <table className="permission-matrix">
            <thead>
              <tr>
                <th scope="col">Scope</th>
                <th scope="col">Web app</th>
                <th scope="col">Container app</th>
              </tr>
            </thead>
            <tbody>
              {NETWORK.map((scope) => <tr key={scope.id}>
                <th scope="row">
                  <strong>{scope.title}</strong>
                  <code>{scope.id}</code>
                </th>
                <td>{scope.web}</td>
                <td>{scope.container}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        <p className="permission-section__note">Native apps can request full network access or none; a scoped permission is rejected because the OS cannot bound a host-networked process.</p>
      </section>

      {GROUPS.map((group) => <section data-wide="true" id={group.id} key={group.id} className="store-app-section permission-section" aria-labelledby={`${group.id}-title`}>
        <div className="permission-section__head">
          <h2 id={`${group.id}-title`}>{group.title}</h2>
          <span className="permission-section__count">{group.permissions.length} {group.permissions.length === 1 ? "permission" : "permissions"}</span>
        </div>
        <p className="permission-section__lead">{group.lead}</p>
        <div className="permission-grid">
          {group.permissions.map((id) => <PermissionCard key={id} id={id} />)}
        </div>
      </section>)}
    </div>
  </div>;
}

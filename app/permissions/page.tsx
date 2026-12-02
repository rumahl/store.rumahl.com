import type {Metadata} from "next";
import Link from "next/link";
import {PermissionCard} from "@/components/PermissionCard";

export const metadata: Metadata = {
  title: "Permissions — rumahl store",
  description: "What an app can and cannot do on rumahl OS, including the network scopes.",
};

const NETWORK = [
  {id: "com.rumahl.os.network", runtime: "web", label: "Web app · network access"},
  {id: "com.rumahl.os.network.internet", runtime: "web", label: "Web app · internet only"},
  {id: "com.rumahl.os.network.local", runtime: "web", label: "Web app · local network only"},
  {id: "com.rumahl.os.network", runtime: "container", label: "Container · full network access"},
  {id: "com.rumahl.os.network.internet", runtime: "container", label: "Container · internet only"},
  {id: "com.rumahl.os.network.local", runtime: "container", label: "Container · local network only"},
];

const PLATFORM = [
  "com.rumahl.os.settings",
  "com.rumahl.os.window",
  "com.rumahl.os.notification",
  "com.rumahl.os.warnings",
  "com.rumahl.os.emergency",
  "com.rumahl.os.theme",
  "com.rumahl.os.info",
  "com.rumahl.os.capabilities",
];

export default function PermissionsPage() {
  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>Permissions</span>
    </nav>
    <section className="store-page-head">
      <span className="store-eyebrow">Platform</span>
      <h1>What apps can ask for.</h1>
      <p>Every permission is checked against the live installation on every call. The app manifest is authoritative; this page explains the vocabulary. A signed package is not a certification.</p>
      <p>Without a network permission an app gets no outbound route at all. Web apps never get a socket; the OS performs the request. Container apps get a bridge network and the host firewall enforces the declared reach.</p>
    </section>
    <section className="store-section store-section--tight" aria-labelledby="network-permissions">
      <h2 id="network-permissions">Network</h2>
      <p className="store-section-lead">The same permission means a brokered origin list for a web app and a firewall-bounded bridge for a container. Both are checked independently of the app.</p>
      <div className="permission-grid">
        {NETWORK.map((permission) => <div className="permission-slot" key={`${permission.id}-${permission.runtime}`}>
          <span className="permission-slot__label">{permission.label}</span>
          <PermissionCard id={permission.id} runtime={permission.runtime} />
        </div>)}
      </div>
    </section>
    <section className="store-section store-section--tight" aria-labelledby="platform-permissions">
      <h2 id="platform-permissions">Platform resources</h2>
      <p className="store-section-lead">These are granted per installation and re-checked at call time. An app never receives a privileged host handle.</p>
      <div className="permission-grid">
        {PLATFORM.map((id) => <PermissionCard key={id} id={id} />)}
      </div>
    </section>
  </>;
}

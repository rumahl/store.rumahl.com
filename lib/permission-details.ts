import {permissionLabel} from "./permissions";

export interface PermissionDetail {
  id: string;
  title: string;
  summary: string;
  can: readonly string[];
  cannot: readonly string[];
}

const DETAILS: Record<string, Omit<PermissionDetail, "id">> = {
  "com.rumahl.os.settings": {
    title: "App settings",
    summary: "The app can read and write its own manifest settings for this installation.",
    can: [
      "Store configuration bound to this installation.",
      "Write secret values that stay encrypted and write-only.",
    ],
    cannot: [
      "Read another app's settings or secrets.",
      "Read back a secret after writing it.",
    ],
  },
  "com.rumahl.os.window": {
    title: "Window controls",
    summary: "The app can open and control its own window.",
    can: ["Open, focus and close its own window."],
    cannot: [
      "Control the shell, the desktop or another app's window.",
      "Hide dialogs or prompts owned by the platform.",
    ],
  },
  "com.rumahl.os.notification": {
    title: "Notifications",
    summary: "The app can show notifications with its own name and icon.",
    can: ["Send notifications that you can dismiss."],
    cannot: [
      "Read or dismiss notifications from other apps.",
      "Replace system or security prompts.",
    ],
  },
  "com.rumahl.os.warnings": {
    title: "Weather warnings",
    summary: "The app can publish severe-weather warnings under its own source identity.",
    can: ["Register or update warnings for its own source."],
    cannot: [
      "Choose another source or impersonate the OS.",
      "Publish emergency-level warnings without the emergency permission.",
    ],
  },
  "com.rumahl.os.emergency": {
    title: "Emergency warnings",
    summary: "The app can publish emergency-level warnings after the OS checks the installation and source.",
    can: ["Publish an emergency-level warning for its own source."],
    cannot: [
      "Bypass the installation or source check.",
      "Turn an emergency warning into a system or shell action.",
    ],
  },
  "com.rumahl.os.theme": {
    title: "Theme values",
    summary: "The app can read the active shell theme values exposed to apps.",
    can: ["Use the current colours and appearance values in its own UI."],
    cannot: [
      "Change the system theme or another app's appearance.",
      "Read wallpaper files or personal media.",
    ],
  },
  "com.rumahl.os.info": {
    title: "Device information",
    summary: "The app can read non-secret device information exposed by the platform.",
    can: ["Read the device name, OS version and current addresses."],
    cannot: [
      "Read accounts, sessions or secrets.",
      "Read files or another app's data.",
    ],
  },
  "com.rumahl.os.capabilities": {
    title: "App capabilities",
    summary: "The app can invoke the platform capabilities you grant to this installation.",
    can: ["Call the capabilities it declared and you approved."],
    cannot: [
      "Call undeclared capabilities or ones you denied.",
      "Bypass the permission check at call time.",
    ],
  },
};

const NETWORK: Record<string, Record<string, Omit<PermissionDetail, "id">>> = {
  web: {
    "com.rumahl.os.network": {
      title: "Network access",
      summary: "The OS performs HTTP(S) requests for this app to origins you approve for this installation. Nothing connects directly.",
      can: [
        "Reach websites and local services you explicitly allow.",
        "Send requests through the platform broker with the app's identity.",
      ],
      cannot: [
        "Open raw sockets, scan the network or read cookies, tokens or secret plaintext.",
        "Reach an origin you did not approve.",
        "Read another app's traffic or data.",
      ],
    },
    "com.rumahl.os.network.internet": {
      title: "Internet access",
      summary: "Brokered HTTP(S) to public origins you approve. Private, link-local and multicast addresses are always refused.",
      can: ["Call public websites and APIs you allow."],
      cannot: [
        "Reach LAN devices, the router or a local service.",
        "Resolve a public name to a private address and connect to it.",
      ],
    },
    "com.rumahl.os.network.local": {
      title: "Local network access",
      summary: "Brokered HTTP(S) to private and loopback origins you approve. Public internet origins are refused.",
      can: ["Reach the local services and devices you allow."],
      cannot: [
        "Call public internet origins.",
        "Scan the network or open raw sockets.",
      ],
    },
  },
  native: {
    "com.rumahl.os.network": {
      title: "Full network access",
      summary: "Native apps share the host network namespace, so the OS cannot bound their destinations. Only enable native apps you trust.",
      can: [
        "Reach LAN devices, internet hosts and other apps' container addresses.",
        "Use any protocol the host can route.",
      ],
      cannot: [
        "Read host files or secrets outside the native sandbox.",
        "Ask for a narrower network scope; native apps are all-or-nothing.",
      ],
    },
  },
  container: {
    "com.rumahl.os.network": {
      title: "Full network access",
      summary: "The container gets a normal bridge network: LAN and internet, not a brokered origin list.",
      can: [
        "Reach LAN devices and internet hosts the platform can route to.",
        "Use protocols that need raw sockets, multicast or non-HTTP ports.",
      ],
      cannot: [
        "Read host files, devices or secrets outside its sandbox.",
        "Reach another app's container network.",
      ],
    },
    "com.rumahl.os.network.internet": {
      title: "Internet only",
      summary: "The container gets a bridge network, but the host firewall drops private, link-local and multicast destinations.",
      can: ["Reach public internet hosts with any protocol."],
      cannot: [
        "Reach the router, LAN devices or local services.",
        "Use mDNS or other local discovery.",
      ],
    },
    "com.rumahl.os.network.local": {
      title: "Local network only",
      summary: "The container gets a bridge network, but the host firewall drops public internet destinations.",
      can: [
        "Reach LAN devices, local services and mDNS discovery.",
        "Use protocols that need raw sockets on the local network.",
      ],
      cannot: [
        "Reach internet hosts or public DNS.",
        "Download packages or call a cloud API.",
      ],
    },
  },
};

function runtimeKey(runtime: string): "web" | "container" | "native" {
  if (runtime === "container" || runtime === "native") return runtime;
  return "web";
}

export function permissionDetail(id: string, runtime = "web"): PermissionDetail {
  const network = NETWORK[runtimeKey(runtime)][id];
  if (network) return {id, ...network};
  const detail = DETAILS[id];
  if (detail) return {id, ...detail};
  // A scoped network id without a known runtime still gets the honest
  // container description: that is the broader of the two.
  const fallback = NETWORK.container[id] ?? NETWORK.web[id];
  if (fallback) return {id, ...fallback};
  return {
    id,
    title: permissionLabel(id),
    summary: "This app declared this permission. The platform checks it for the live installation on every call.",
    can: ["Use the resource described by the permission after you grant it."],
    cannot: [
      "Bypass the app sandbox.",
      "Read another app's data or secrets.",
      "Use a permission you did not grant.",
    ],
  };
}

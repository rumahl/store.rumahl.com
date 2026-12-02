import {permissionLabel} from "./permissions";

export interface PermissionDetail {
  id: string;
  title: string;
  summary: string;
  can: readonly string[];
  cannot: readonly string[];
}

const DETAILS: Record<string, Omit<PermissionDetail, "id">> = {
  "com.rumahl.os.network": {
    title: "Network access",
    summary: "The OS performs HTTP(S) requests for this app to origins you approve for this installation.",
    can: [
      "Reach local services and websites you explicitly allow.",
      "Send requests through the platform bridge with the app's identity.",
    ],
    cannot: [
      "Open raw sockets or read cookies, tokens or the secret plaintext.",
      "Reach origins you did not approve.",
      "Read another app's traffic or data.",
    ],
  },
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

export function permissionDetail(id: string): PermissionDetail {
  const detail = DETAILS[id];
  if (detail) return {id, ...detail};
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

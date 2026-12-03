/**
 * Display labels for permission IDs. The catalog and the manifest keep the
 * stable IDs; only the storefront renders the human label.
 */
const LABELS: Record<string, string> = {
  "com.rumahl.os.network": "Network access",
  "com.rumahl.os.clipboard": "Clipboard",
  "com.rumahl.os.apps": "Installed apps",
  "com.rumahl.os.storage": "Storage usage",
  "com.rumahl.pets.interact": "Pets",
  "rumahl.files.read": "Read picked files",
  "rumahl.files.write": "Save to picked files",
  "rumahl.apps.launch": "Launch apps",
  "com.rumahl.os.network.internet": "Internet access",
  "com.rumahl.os.network.local": "Local network access",
  "com.rumahl.os.capabilities": "App capabilities",
  "com.rumahl.os.notification": "Notifications",
  "com.rumahl.os.settings": "App settings",
  "com.rumahl.os.theme": "Theme and appearance",
  "com.rumahl.os.warnings": "Weather warnings",
  "com.rumahl.os.window": "Window controls",
  "com.rumahl.os.info": "Device information",
  "com.rumahl.os.emergency": "Emergency actions",
};

export function permissionLabel(value: string): string {
  if (LABELS[value]) return LABELS[value];
  const tail = value.replace(/^com\.rumahl\.(os\.)?/, "").replace(/[._-]+/g, " ").trim();
  return tail ? tail.charAt(0).toUpperCase() + tail.slice(1) : value;
}

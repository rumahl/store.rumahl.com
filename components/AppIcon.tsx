import {AppIconImage} from "@/components/AppIconImage";
import {UpcomingBadge} from "@/components/UpcomingBadge";
import type {StoreApp} from "@/lib/types";

export function AppIcon({app, size = "md", onHue}: {app: StoreApp; size?: "sm" | "md" | "lg" | "xl"; onHue?: (hue: number | null) => void}) {
  const initial = app.title.trim().slice(0, 1).toLocaleUpperCase() || "·";
  const icon = <span className={`store-app-icon store-app-icon--${size}`} data-app={app.id} aria-hidden="true">
    {app.iconUrl
      ? <AppIconImage src={app.iconUrl} onHue={onHue} />
      : <span>{initial}</span>}
  </span>;
  if (!app.showcase) return icon;
  return <span className="store-upcoming-icon">
    {icon}
    <UpcomingBadge overlay />
  </span>;
}

import {AppIconImage} from "@/components/AppIconImage";
import type {StoreApp} from "@/lib/types";

export function AppIcon({app, size = "md", onHue}: {app: StoreApp; size?: "sm" | "md" | "lg" | "xl"; onHue?: (hue: number | null) => void}) {
  const initial = app.title.trim().slice(0, 1).toLocaleUpperCase() || "·";
  return <span className={`store-app-icon store-app-icon--${size}`} data-app={app.id} aria-hidden="true">
    {app.iconUrl
      ? <AppIconImage src={app.iconUrl} onHue={onHue} />
      : <span>{initial}</span>}
  </span>;
}

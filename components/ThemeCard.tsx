import Link from "next/link";
import type {StoreTheme} from "@/lib/types";

export function ThemeCard({theme}: {theme: StoreTheme}) {
  return <Link href={`/themes/${encodeURIComponent(theme.id)}`} className="store-theme-card">
    <span className="store-theme-card__preview">
      {theme.iconUrl
        ? <img src={theme.iconUrl} alt="" width={640} height={400} loading="lazy" />
        : <span aria-hidden="true">Aa</span>}
    </span>
    <span className="store-theme-card__body">
      <strong>{theme.title}</strong>
      <span>{theme.summary || "A theme for the rumahl shell."}</span>
      <small>{theme.modes.join(" · ") || "Light, dark"}</small>
    </span>
  </Link>;
}

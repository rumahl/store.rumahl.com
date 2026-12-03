import Link from "next/link";
import {AppIcon} from "@/components/AppIcon";
import {ArrowIcon} from "@/components/ArrowIcon";
import {PromoTitle} from "@/components/PromoTitle";
import type {StoreApp} from "@/lib/types";

export function AppPromoCard({app, image = app.screenshots[0], priority = false, showCategory = true}: {
  app: StoreApp;
  image?: string;
  priority?: boolean;
  showCategory?: boolean;
}) {
  const artwork = image ?? app.iconUrl;
  return <Link
    className="store-promo-card"
    href={`/apps/${encodeURIComponent(app.id)}`}
    data-preview={Boolean(image)}
    data-aspect={app.screenshotAspect}
    data-app-accent
    draggable={false}
  >
    {artwork && <img className="store-promo-card__wash" src={artwork} alt="" loading={priority ? "eager" : "lazy"} draggable={false} />}
    {image && <span className="store-promo-card__media">
      <img src={image} alt="" width={1200} height={750} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} draggable={false} />
    </span>}
    <span className="store-promo-card__copy">
      <AppIcon app={app} size="lg" />
      {showCategory && <span className="store-promo-card__category">{app.categories[0] ?? "App"}{app.showcase ? " · Upcoming" : ""}</span>}
      <PromoTitle title={app.title} />
      {app.summary && <span className="store-promo-card__summary">{app.summary}</span>}
    </span>
    <span className="store-promo-card__arrow"><ArrowIcon diagonal /></span>
  </Link>;
}

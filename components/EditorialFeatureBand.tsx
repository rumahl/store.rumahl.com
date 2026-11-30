import {ArrowIcon} from "@/components/ArrowIcon";
import Link from "next/link";
import {targetHref} from "@/lib/editorial";
import type {StoreApp} from "@/lib/types";

export function EditorialFeatureBand({eyebrow, title, summary, cta, target, apps}: {
  eyebrow: string;
  title: string;
  summary: string;
  cta: string;
  target: string;
  apps: readonly StoreApp[];
}) {
  const lead = apps.find((app) => app.screenshots.length > 0) ?? apps[0];
  return <aside className="store-feature-band">
    <div className="store-feature-band__copy">
      <span className="store-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{summary}</p>
      <Link href={targetHref(target)} className="rwds-button" data-variant="inverse">{cta}<ArrowIcon /></Link>
    </div>
    <div className="store-feature-band__media" aria-hidden="true">
      {lead?.screenshots[0] ? <img src={lead.screenshots[0]} alt="" width={1208} height={756} loading="lazy" /> : null}
    </div>
  </aside>;
}

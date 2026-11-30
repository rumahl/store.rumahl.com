"use client";

import {useState, type CSSProperties} from "react";
import Link from "next/link";
import {AppIcon} from "@/components/AppIcon";
import {ArrowIcon} from "@/components/ArrowIcon";
import {CategoryIcon} from "@/components/CategoryIcon";
import {categoryTone} from "@/lib/category-tone";
import {collectionHref} from "@/lib/editorial";
import type {EditorialCollection, StoreApp} from "@/lib/types";

export function CollectionCard({collection, apps}: {collection: EditorialCollection; apps: readonly StoreApp[]}) {
  const [hues, setHues] = useState<Record<string, number | null>>({});
  const colors = apps.flatMap((app) => typeof hues[app.id] === "number" ? [`hsl(${hues[app.id]} 66% 52%)`] : []);
  const mix = colors.reduce((previous, color, index) =>
    index ? `color-mix(in oklab, ${previous} ${index / (index + 1) * 100}%, ${color})` : color, "");
  const paint = colors.length
    ? {"--collection-lead": colors[0], "--collection-mix": mix} as CSSProperties
    : undefined;

  return <Link href={collectionHref(collection)} className="store-collection" data-tone={categoryTone(collection.category)} style={paint}>
    <span className="store-collection__top">
      <span className="store-collection__icons" aria-hidden="true">
        {apps.length
          ? apps.map((app) => <AppIcon key={app.id} app={app} onHue={(hue) => {
            setHues((previous) => previous[app.id] === hue ? previous : {...previous, [app.id]: hue});
          }} />)
          : <span className="store-collection__symbol"><CategoryIcon category={collection.category} /></span>}
      </span>
      <span className="store-collection__arrow"><ArrowIcon diagonal /></span>
    </span>
    <span className="store-collection__body">
      <strong>{collection.title}</strong>
      {collection.summary && <span>{collection.summary}</span>}
    </span>
  </Link>;
}

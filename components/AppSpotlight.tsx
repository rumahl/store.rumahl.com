"use client";

import {type ReactNode} from "react";
import useEmblaCarousel from "embla-carousel-react";
import {AppPromoCard} from "@/components/AppPromoCard";
import {CarouselControls, useCarouselPages} from "@/components/CarouselControls";
import {SectionHead} from "@/components/SectionHead";
import type {StoreApp} from "@/lib/types";

export function AppSpotlight({apps, layout, cover, children}: {
  apps: readonly StoreApp[];
  layout: "feature" | "mosaic";
  cover?: {appId: string; image: string};
  children: ReactNode;
}) {
  const groupSize = layout === "mosaic" ? 3 : 1;
  const groups = Array.from({length: Math.ceil(apps.length / groupSize)}, (_, index) =>
    apps.slice(index * groupSize, (index + 1) * groupSize));
  const [viewport, api] = useEmblaCarousel({align: "start", loop: true});
  const {active, count} = useCarouselPages(api);
  const imageFor = (app: StoreApp) => cover?.appId === app.id ? cover.image : app.screenshots[0];
  const lead = groups[active]?.[0] ?? apps[0];
  const artwork = lead && (imageFor(lead) ?? lead.iconUrl);

  return <div className="store-discover-stage" data-layout={layout}>
    {artwork && <div className="store-stage-wash" aria-hidden="true"><img key={artwork} src={artwork} alt="" /></div>}
    <div className="store-home-feed store-home-feed--stage">
      {children}
      {groups.length > 0 && <section id="featured" aria-labelledby="spotlight-title">
        <SectionHead id="spotlight-title" title="In the spotlight" action="Browse featured" actionHref="/apps?sort=featured" />
        <div className="store-carousel-viewport" ref={viewport} role="region" aria-label="Spotlight" aria-roledescription="carousel">
          <div className="store-carousel-track store-spotlight-track">
            {groups.map((group) => <div className="store-spotlight-group" key={group[0].id} data-count={group.length}>
              {group.map((app) => <AppPromoCard key={app.id} app={app} image={imageFor(app)} priority={app.id === apps[0]?.id} />)}
            </div>)}
          </div>
        </div>
        <CarouselControls api={api} active={active} count={count} label="Spotlight" />
      </section>}
    </div>
  </div>;
}

export function AppPreviewRail({apps}: {apps: readonly StoreApp[]}) {
  const [viewport, api] = useEmblaCarousel({align: "start", loop: true});
  const {active, count} = useCarouselPages(api);

  if (!apps.length) return null;
  return <section aria-labelledby="preview-rail-title">
    <SectionHead id="preview-rail-title" title="Explore more apps" action="All apps" actionHref="/apps" />
    <div className="store-carousel-viewport store-promo-rail" ref={viewport} role="region" aria-label="App previews" aria-roledescription="carousel">
      <div className="store-carousel-track">
        {apps.map((app) => <div className="store-promo-rail__slide" key={app.id}><AppPromoCard app={app} showCategory={false} /></div>)}
      </div>
    </div>
    <CarouselControls api={api} active={active} count={count} label="App previews" />
  </section>;
}

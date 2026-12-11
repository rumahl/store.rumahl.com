import Link from "next/link";
import {AppListCard} from "@/components/AppListCard";
import {AppPreviewRail, AppSpotlight} from "@/components/AppSpotlight";
import {CollectionCard} from "@/components/CollectionCard";
import {EditorialFeatureBand} from "@/components/EditorialFeatureBand";
import {StoreCategories} from "@/components/StoreCategories";
import {SectionHead} from "@/components/SectionHead";
import {ThemeCard} from "@/components/ThemeCard";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {collectionPreviewApps} from "@/lib/collections";
import {dailyDiscovery} from "@/lib/discovery";
import {resolveEditorial} from "@/lib/editorial";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getCatalog();
  const {hero, featuredApps, popularApps, recentApps, feature, collections, categories} = resolveEditorial(catalog);
  const allApps = allCatalogApps(catalog);
  const themes = catalog.themes.slice(0, 3);
  const heroImage = hero.image;
  const coverApp = heroImage ? allApps.find((app) => !app.showcase && app.screenshots.includes(heroImage)) : undefined;
  const today = new Date();
  const editorialOrder = [...new Set([...featuredApps, ...allApps])];
  // Upcoming releases stay in their own section; never in the top spotlight.
  const illustratedApps = editorialOrder.filter((app) => !app.showcase && app.screenshots.length);
  const daily = dailyDiscovery(illustratedApps.length ? illustratedApps : editorialOrder, today);
  const spotlightApps = daily.apps.slice(0, 6);
  const previewApps = [...daily.apps.slice(3), ...daily.apps.slice(0, 3)]
    .filter((app) => app.screenshots.length)
    .slice(0, 8);
  const installableApps = dailyDiscovery(editorialOrder.filter((app) => !app.showcase), today).apps;
  const discoveryApps = installableApps.length ? installableApps : daily.apps;
  const editorial = catalog.showcaseApps.length ? catalog.showcaseEditorial ?? catalog.editorial : catalog.editorial;
  const newApps = recentApps.filter((app) => editorial?.recent?.includes(app.id));

  return <>
    <AppSpotlight apps={spotlightApps} layout={daily.layout} cover={coverApp && heroImage ? {appId: coverApp.id, image: heroImage} : undefined}>
      <header className="store-discover-head">
        <h1>Discover<span>.</span></h1>
        <p>Apps and themes for rumahl OS.</p>
      </header>
    </AppSpotlight>

    <div className="store-home-categories">
      <StoreCategories categories={categories} />
    </div>

    <div className="store-home-feed">
      <section aria-labelledby="store-apps-title">
        <SectionHead
          id="store-apps-title"
          title={installableApps.length ? "Ready to install" : "Apps to explore"}
          action={installableApps.length ? "All installable apps" : "All apps"}
          actionHref={installableApps.length ? "/apps?availability=installable" : "/apps"}
        />
        {allApps.length
          ? <div className="store-app-list-grid">
            {discoveryApps.slice(0, 6).map((app) => <AppListCard key={app.id} app={app} />)}
          </div>
          : <p className="store-empty-note">The catalog is empty. <Link href="/submit">Submit an app</Link>.</p>}
      </section>

      <AppPreviewRail apps={previewApps} />

      {collections.length ? <section id="collections" aria-labelledby="store-collections-title">
        <SectionHead id="store-collections-title" title="Collections" action="All collections" actionHref="/collections" />
        <div className="store-collections">
          {collections.map((collection) => <CollectionCard
            key={collection.id}
            collection={collection}
            apps={collectionPreviewApps(collection, editorialOrder)}
          />)}
        </div>
      </section> : null}

      {popularApps.length ? <div className="store-home-charts">
        <section aria-labelledby="store-charts-title">
          <SectionHead id="store-charts-title" title={editorial?.popular?.length ? "Popular picks" : "More to explore"} />
          <div className="store-app-list-grid">{popularApps.map((app) => <AppListCard key={app.id} app={app} />)}</div>
        </section>
        {newApps.length ? <section aria-labelledby="store-new-title">
          <SectionHead id="store-new-title" title="New arrivals" />
          <div className="store-app-list-grid">{newApps.map((app) => <AppListCard key={app.id} app={app} />)}</div>
        </section> : null}
      </div> : null}

      <section aria-labelledby="store-themes-title">
        <SectionHead id="store-themes-title" title="Themes for the shell" action="All themes" actionHref="/themes" />
        {themes.length
          ? <div className="store-theme-row">{themes.map((theme) => <ThemeCard key={theme.id} theme={theme} />)}</div>
          : <p className="store-empty-note">The first themes are on the way. <Link href="/submit">Submit a theme</Link>.</p>}
      </section>

      {feature.apps.length ? <EditorialFeatureBand
        eyebrow={feature.eyebrow}
        title={feature.title}
        summary={feature.summary}
        cta={feature.cta}
        target={feature.target}
        apps={feature.apps}
      /> : null}
    </div>
  </>;
}

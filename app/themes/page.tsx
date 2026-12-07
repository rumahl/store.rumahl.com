import type {Metadata} from "next";
import Link from "next/link";
import {CategoryIcon} from "@/components/CategoryIcon";
import {StoreCategories} from "@/components/StoreCategories";
import {ThemeCard} from "@/components/ThemeCard";
import {getCatalog} from "@/lib/catalog";
import {categoryTone} from "@/lib/category-tone";
import {categorySlug} from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Themes",
  description: "RUI themes for rumahl OS: light and dark surfaces, warm and minimal palettes, installed through the same public store as apps.",
};

interface SearchParams {
  mode?: string | string[];
  category?: string | string[];
}

function readParam(input: string | string[] | undefined, limit: number) {
  return ((Array.isArray(input) ? input[0] : input) ?? "").trim().slice(0, limit);
}

const modeLabel = (mode: string) => mode === "light" ? "Light" : mode === "dark" ? "Dark" : mode;

export default async function ThemesPage({searchParams}: {searchParams: Promise<SearchParams>}) {
  const params = await searchParams;
  const catalog = await getCatalog();
  const themes = catalog.themes;
  const modes = [...new Set(themes.flatMap((theme) => theme.modes.map((mode) => mode.toLowerCase())))].sort();
  const categories = [...new Set(themes.flatMap((theme) => theme.categories))].sort((left, right) => left.localeCompare(right, "en"));
  const requestedMode = readParam(params.mode, 16).toLowerCase();
  const requestedCategory = readParam(params.category, 48);
  const mode = modes.includes(requestedMode) ? requestedMode : "";
  const category = categories.includes(requestedCategory) ? requestedCategory : "";
  const filtered = themes.filter((theme) =>
    (!mode || theme.modes.some((entry) => entry.toLowerCase() === mode))
    && (!category || theme.categories.includes(category)));
  const visible = [...filtered].sort((left, right) =>
    Number(right.featured) - Number(left.featured) || left.title.localeCompare(right.title, "en"));
  const filteredAny = Boolean(mode || category);
  const themesHref = (next: {mode?: string; category?: string}) => {
    const search = new URLSearchParams();
    if (next.mode) search.set("mode", next.mode);
    if (next.category) search.set("category", next.category);
    return search.size ? `/themes?${search}` : "/themes";
  };
  const themeCategoryHref = (value: string) => value ? `/themes/categories/${categorySlug(value)}` : "/themes";
  const lightCount = themes.filter((theme) => theme.modes.some((entry) => entry.toLowerCase() === "light")).length;
  const darkCount = themes.filter((theme) => theme.modes.some((entry) => entry.toLowerCase() === "dark")).length;

  return <div className="store-catalog">
    <header className="store-catalog-head">
      <h1>Themes<span>.</span></h1>
      <p className="store-catalog-lead">
        Change the surface, type and accent of the rumahl shell. Themes are their own packages:
        installing an app never installs a theme, and a theme never touches your apps.
      </p>
      <div className="store-page-actions">
        <Link href="/submit" className="rwds-button" data-variant="primary">Submit a theme</Link>
        <a href="https://rumahl.dev/docs/themes/" className="store-section-link">Theme docs</a>
      </div>
      <StoreCategories
        categories={categories}
        active={category}
        categoryHref={themeCategoryHref}
        allLabel="All themes"
        ariaLabel="Browse theme categories"
      />
    </header>

    <div className="store-results-bar">
      <p className="store-result-note">
        {filteredAny
          ? <>{visible.length} of {themes.length} {themes.length === 1 ? "theme" : "themes"} · <Link href="/themes">Clear filters</Link></>
          : <>{visible.length} {visible.length === 1 ? "theme" : "themes"} · {lightCount} light · {darkCount} dark</>}
      </p>
      <div className="store-results-controls">
        {modes.length > 1 ? <nav className="store-sort" aria-label="Filter themes by mode">
          <Link href={themesHref({category})} aria-current={!mode ? "true" : undefined}>All modes</Link>
          {modes.map((entry) => <Link
            key={entry}
            href={themesHref({mode: entry, category})}
            aria-current={mode === entry ? "true" : undefined}
          >{modeLabel(entry)}</Link>)}
        </nav> : null}
      </div>
    </div>

    {visible.length
      ? <div className="store-catalog-groups">
          <section data-wide="true">
            <h2>
              <Link href={category ? themeCategoryHref(category) : "/themes"} className="store-catalog-category-title" data-tone={categoryTone(category || "themes")}>
                <span><CategoryIcon category={category || "Themes"} /></span>{category || "All themes"}
              </Link>
            </h2>
            <div className="store-theme-row">{visible.map((theme) => <ThemeCard key={theme.id} theme={theme} />)}</div>
          </section>
        </div>
      : <div className="store-empty">
          <h2>{themes.length ? "No themes match these filters." : "The first themes are on the way."}</h2>
          <p>{themes.length
            ? "Try another mode, or show every theme."
            : "Theme packages are accepted through the same submission workflow as apps."}</p>
          {filteredAny
            ? <Link href="/themes" className="rwds-button" data-variant="secondary">Show all themes</Link>
            : <Link href="/submit" className="rwds-button" data-variant="secondary">Submit a theme</Link>}
        </div>}

    <section className="store-service-explainer">
      <div>
        <span className="store-eyebrow">How themes work</span>
        <h2>One shell, your surface.</h2>
      </div>
      <div className="store-service-explainer__points">
        <div>
          <strong>Find a theme</strong>
          <p>Every theme lists the modes it supports, its palette and the author who maintains it.</p>
        </div>
        <div>
          <strong>Install in rumahl OS</strong>
          <p>The theme manager installs the package. Apps keep running and your files stay where they are.</p>
        </div>
        <div>
          <strong>Switch any time</strong>
          <p>Apply a theme per mode, or return to the default shell without reinstalling your apps.</p>
        </div>
      </div>
    </section>

    <div className="store-trust">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 8.5-4-1-7-4.1-7-8.5V6Z" /><path d="m9 12 2 2 4-4" /></svg>
      <div>
        <strong>Same store, separate contract</strong>
        <p>A theme is a visual layer for the shell, not an app. An app install cannot replace your interface, and a theme cannot request app permissions.</p>
      </div>
    </div>
  </div>;
}

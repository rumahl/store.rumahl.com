import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {CategoryIcon} from "@/components/CategoryIcon";
import {StoreCategories} from "@/components/StoreCategories";
import {ThemeCard} from "@/components/ThemeCard";
import {getCatalog} from "@/lib/catalog";
import {categoryTone} from "@/lib/category-tone";
import {categoryFromSlug, categorySlug} from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

interface SearchParams {
  mode?: string | string[];
}

function readParam(input: string | string[] | undefined, limit: number) {
  return ((Array.isArray(input) ? input[0] : input) ?? "").trim().slice(0, limit);
}

async function resolveCategory(slug: string) {
  const catalog = await getCatalog();
  const categories = [...new Set(catalog.themes.flatMap((theme) => theme.categories))].sort((left, right) => left.localeCompare(right, "en"));
  const category = categoryFromSlug(slug, categories);
  const themes = category ? catalog.themes.filter((theme) => theme.categories.includes(category)) : [];
  return {catalog, categories, category, themes};
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const {slug} = await params;
  const {category, themes} = await resolveCategory(decodeURIComponent(slug));
  return category
    ? {title: `${category} themes`, description: `Themes in ${category} for the rumahl shell. ${themes.length} listings.`}
    : {title: "Theme category not found"};
}

export default async function ThemeCategoryPage({params, searchParams}: {params: Promise<{slug: string}>; searchParams: Promise<SearchParams>}) {
  const {slug} = await params;
  const query = await searchParams;
  const {catalog, categories, category, themes} = await resolveCategory(decodeURIComponent(slug));
  if (!category) notFound();
  const modes = [...new Set(themes.flatMap((theme) => theme.modes.map((mode) => mode.toLowerCase())))].sort();
  const requestedMode = readParam(query.mode, 16).toLowerCase();
  const mode = modes.includes(requestedMode) ? requestedMode : "";
  const visible = themes
    .filter((theme) => !mode || theme.modes.some((entry) => entry.toLowerCase() === mode))
    .sort((left, right) => Number(right.featured) - Number(left.featured) || left.title.localeCompare(right.title, "en"));
  const href = (nextMode: string) => {
    const next = new URLSearchParams();
    if (nextMode) next.set("mode", nextMode);
    return next.size ? `/themes/categories/${categorySlug(category)}?${next}` : `/themes/categories/${categorySlug(category)}`;
  };

  return <div className="store-catalog">
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/themes">Themes</Link><span>/</span><span>{category}</span>
    </nav>

    <header className="store-catalog-head">
      <h1>{category}<span>.</span></h1>
      <p className="store-catalog-lead">Themes in {category} for the rumahl shell. Same store, same review path, separate contract from apps.</p>
      <div className="store-page-actions">
        <Link href="/themes" className="rwds-button" data-variant="secondary">All themes</Link>
        <Link href="/submit" className="rwds-button" data-variant="primary">Submit a theme</Link>
      </div>
      <StoreCategories
        categories={categories}
        active={category}
        categoryHref={(value) => value ? `/themes/categories/${categorySlug(value)}` : "/themes"}
        allLabel="All themes"
        ariaLabel="Browse theme categories"
      />
    </header>

    <div className="store-results-bar">
      <p className="store-result-note">{visible.length} {visible.length === 1 ? "theme" : "themes"} in {category}</p>
      <div className="store-results-controls">
        {modes.length > 1 ? <nav className="store-sort" aria-label="Filter themes by mode">
          <Link href={href("")} aria-current={!mode ? "true" : undefined}>All modes</Link>
          {modes.map((entry) => <Link key={entry} href={href(entry)} aria-current={mode === entry ? "true" : undefined}>
            {entry === "light" ? "Light" : entry === "dark" ? "Dark" : entry}
          </Link>)}
        </nav> : null}
      </div>
    </div>

    {visible.length
      ? <div className="store-catalog-groups">
          <section data-wide="true">
            <h2>
              <Link href={`/themes/categories/${categorySlug(category)}`} className="store-catalog-category-title" data-tone={categoryTone(category)}>
                <span><CategoryIcon category={category} /></span>{category}
              </Link>
            </h2>
            <div className="store-theme-row">{visible.map((theme) => <ThemeCard key={theme.id} theme={theme} />)}</div>
          </section>
        </div>
      : <div className="store-empty">
          <h2>No themes match this mode.</h2>
          <p>Try another mode, or show every theme in {category}.</p>
          {mode ? <Link href={href("")} className="rwds-button" data-variant="secondary">Show all modes</Link> : null}
        </div>}

    <div className="store-trust">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 8.5-4-1-7-4.1-7-8.5V6Z" /><path d="m9 12 2 2 4-4" /></svg>
      <div><strong>Same store, separate contract</strong><p>A theme is a visual layer for the shell, not an app. Installing a theme never installs or modifies an app.</p></div>
    </div>
  </div>;
}

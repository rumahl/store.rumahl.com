import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {AppGallery} from "@/components/AppGallery";
import {InstallDialog} from "@/components/InstallDialog";
import {ThemeCard} from "@/components/ThemeCard";
import {getCatalog} from "@/lib/catalog";
import {categorySlug} from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({params}: {params: Promise<{id: string}>}): Promise<Metadata> {
  const {id} = await params;
  const catalog = await getCatalog();
  const theme = catalog.themes.find((entry) => entry.id === decodeURIComponent(id));
  return theme ? {title: theme.title, description: theme.summary} : {title: "Theme not found"};
}

export default async function ThemeDetailPage({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const catalog = await getCatalog();
  const theme = catalog.themes.find((entry) => entry.id === decodeURIComponent(id));
  if (!theme) notFound();
  const related = catalog.themes.filter((entry) => entry.id !== theme.id).slice(0, 3);
  const category = theme.categories[0];

  return <article className="store-detail store-detail--app store-detail--listing" data-tone="violet">
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/themes">Themes</Link><span>/</span><span>{theme.title}</span>
    </nav>

    <header className="store-app-head store-app-head--artwork">
      {theme.iconUrl ? <img className="store-app-head__wash" src={theme.iconUrl} alt="" /> : null}
      <div className="store-app-head__identity">
        {theme.iconUrl
          ? <img className="store-theme-icon" src={theme.iconUrl} alt="" width={112} height={112} />
          : <span className="store-theme-icon store-theme-icon--fallback" aria-hidden="true">Aa</span>}
        <div className="store-app-head__copy">
          <div className="store-app-head__eyebrow">
            <span>Theme</span>
            <span>·</span>
            <span>{theme.modes.join(" / ") || "Light, dark"}</span>
            <span>·</span>
            <span>{theme.author || "unknown author"}</span>
          </div>
          <h1>{theme.title}</h1>
          <p className="store-app-head__tagline">{theme.summary || "A theme for the rumahl shell."}</p>
        </div>
        <div className="store-app-head__actions">
          <InstallDialog themeId={theme.id} appTitle={theme.title} />
        </div>
      </div>
    </header>

    <dl className="store-app-metadata" aria-label="Theme information">
      <div><dt>Version</dt><dd>{theme.version}</dd></div>
      <div><dt>Category</dt><dd>{category ? <Link href={`/themes/categories/${categorySlug(category)}`}>{category}</Link> : "Theme"}</dd></div>
      <div><dt>Modes</dt><dd>{theme.modes.join(", ") || "Light, dark"}</dd></div>
      <div><dt>Author</dt><dd>{theme.author || "—"}</dd></div>
      <div><dt>Store</dt><dd>store.rumahl.com</dd></div>
    </dl>

    {theme.screenshots.length
      ? <AppGallery images={theme.screenshots} title={theme.title} heading="Preview" />
      : <section className="store-app-gallery" aria-label="No preview">
        <div className="store-app-gallery__fallback">
          {theme.iconUrl ? <img className="store-theme-icon" src={theme.iconUrl} alt="" /> : <span className="store-theme-icon store-theme-icon--fallback" aria-hidden="true">Aa</span>}
          <span>{theme.title}</span>
          <small>The author did not include a preview.</small>
        </div>
      </section>}

    <div className="store-app-body">
      <div className="store-app-body__main">
        <section className="store-app-section">
          <span className="store-eyebrow">About this theme</span>
          <h2>A visual layer for the shell.</h2>
          <p>{theme.description || theme.summary || "No description was provided by the author."}</p>
        </section>

        <section className="store-app-section">
          <span className="store-eyebrow">What it changes</span>
          <h2>Surface, type and accent.</h2>
          <p>The theme manager applies the package to the rumahl shell for the modes it supports. Apps keep their own content and permissions; a theme cannot read app data or replace an app interface.</p>
          <ul className="store-feature-list">
            <li>Modes: {theme.modes.join(", ") || "Light and dark"}</li>
            <li>Style: {theme.categories.join(" · ") || "RUI theme"}</li>
            <li>Self-contained package with no remote fonts, images or network calls</li>
          </ul>
        </section>
      </div>

      <aside className="store-app-body__aside">
        <div className="store-app-details">
          <span className="store-eyebrow">Theme details</span>
          <dl>
            <div><dt>Modes</dt><dd>{theme.modes.join(", ") || "—"}</dd></div>
            <div><dt>Category</dt><dd>{theme.categories.join(", ") || "—"}</dd></div>
            <div><dt>Theme ID</dt><dd><code>{theme.id}</code></dd></div>
            <div><dt>Package</dt><dd><a href={theme.packageUrl} rel="noreferrer">Open theme JSON ↗</a></dd></div>
          </dl>
        </div>

        <div className="store-trust">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 8.5-4-1-7-4.1-7-8.5V6Z" /><path d="m9 12 2 2 4-4" /></svg>
          <div><strong>Same store, separate contract</strong><p>The theme manager installs themes. An app install does not install a theme, and a theme is not an app.</p></div>
        </div>
      </aside>
    </div>

    {related.length ? <section className="store-related">
      <div className="store-section-head"><div><span className="store-eyebrow">Keep exploring</span><h2>More themes</h2></div><Link href="/themes" className="store-section-link">See all <span aria-hidden="true">→</span></Link></div>
      <div className="store-theme-row">{related.map((entry) => <ThemeCard key={entry.id} theme={entry} />)}</div>
    </section> : null}
  </article>;
}

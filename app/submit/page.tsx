import type {Metadata} from "next";
import {SectionHead} from "@/components/SectionHead";
import {SourceCopy} from "@/components/SourceCopy";
import {sourceUrl} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Submit",
  description: "Submit an app or theme to the public rumahl store through GitHub issues and pull requests.",
};

export default function SubmitPage() {
  return <div className="store-catalog">
    <header className="store-catalog-head">
      <h1>Submit<span>.</span></h1>
      <p className="store-catalog-lead">
        Bring something useful. The public store is curated, not an upload form. Every app and theme
        starts as an issue and lands as a reviewed pull request, so the catalog stays small enough to trust.
      </p>
      <div className="store-page-actions">
        <a className="rwds-button" data-variant="primary" href="https://github.com/rumahl/apps/issues/new?template=app-submission.yml">Open an app issue</a>
        <a className="rwds-button" data-variant="secondary" href="https://github.com/rumahl/apps/blob/main/CONTRIBUTING.md">Contributor guide</a>
      </div>
    </header>

    <div className="store-catalog-groups" aria-label="Submission paths">
      <section className="store-app-section">
        <span className="store-eyebrow">01 · App</span>
        <h2>Submit an app</h2>
        <p>Web, container or native. The listing needs a package source, an accurate upstream developer and a build a reviewer can install. rumahl signs curated packages after review, in CI or on the signing machine.</p>
        <ul className="store-feature-list">
          <li>A stable app ID and an accurate upstream developer</li>
          <li>Curated apps are signed by rumahl; no submitter key is needed. Unsigned packages are allowed and marked in the store.</li>
          <li>A build a reviewer can install and verify</li>
          <li>Icon, real screenshots, summary and up to six categories</li>
          <li>Runtime, permissions and a public source or package URL</li>
        </ul>
        <div className="store-submit-actions">
          <a className="rwds-button" data-variant="primary" href="https://github.com/rumahl/apps/issues/new?template=app-submission.yml">Open app issue</a>
          <a className="store-section-link" href="https://github.com/rumahl/apps/blob/main/CONTRIBUTING.md">Read the guide</a>
          <a className="store-section-link" href="https://github.com/rumahl/apps/blob/main/docs/signing-keys.md">Signing keys</a>
        </div>
      </section>

      <section className="store-app-section">
        <span className="store-eyebrow">02 · Theme</span>
        <h2>Submit a theme</h2>
        <p>Themes use the same store and the same review path. Ship a self-contained JSON package with a real preview.</p>
        <ul className="store-feature-list">
          <li>A theme contract with light and/or dark modes</li>
          <li>Preview image and screenshots taken from the package itself</li>
          <li>No remote fonts, images, styles or network calls</li>
          <li>Author, version and the modes it supports</li>
        </ul>
        <div className="store-submit-actions">
          <a className="rwds-button" data-variant="primary" href="https://github.com/rumahl/apps/issues/new?template=theme-submission.yml">Open theme issue</a>
          <a className="store-section-link" href="https://rumahl.dev/docs/themes/">Theme docs</a>
        </div>
      </section>

      <section data-wide="true" className="store-app-section" aria-labelledby="submit-workflow-title">
        <SectionHead id="submit-workflow-title" kicker="The workflow" title="Issue, pull request, catalog." />
        <ol className="store-workflow">
          <li>
            <span>01</span>
            <div>
              <strong>Open an issue</strong>
              <p>Use the app or theme form: ID, publisher, version, runtime and what a reviewer should test.</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>Submit the package</strong>
              <p>A listed app can be imported automatically from its store-signed release. A new app needs one pull request with the listing, icon, screenshots and source repository; rumahl signs it after review, in CI or on the signing machine.</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>Review, merge and publish</strong>
              <p>A maintainer reviews every import. After merge, the catalog workflow regenerates <code>store.json</code> and the package documents; the storefront reads them at runtime.</p>
            </div>
          </li>
        </ol>
        <p className="store-fineprint">Already listed? Once the store signs a new release, the catalog updates automatically through the release dispatch; the storefront needs no deployment. Apps without that workflow can open an issue for each new version.</p>
        <div className="store-warning">
          <strong>Issues and pull requests are public.</strong>
          <p>Never paste private keys, signing seeds, tokens or user data. Report a vulnerability through <a href="https://rumahl.com/security">rumahl.com/security</a> instead of a public issue.</p>
        </div>
      </section>

      <section data-wide="true" className="store-app-section" aria-labelledby="submit-review-title">
        <SectionHead id="submit-review-title" kicker="Review" title="What a maintainer checks." />
        <ul className="store-feature-list">
          <li>The upstream developer (optionally GitHub-verified), submitter and the store signing identity</li>
          <li>The signed manifest and every digest in the release</li>
          <li>Listing copy, icon, screenshots and categories against the package</li>
          <li>Runtime, permission surface and the install test in rumahl OS</li>
          <li>That no private material is part of the release</li>
          <li>That a removal or revocation can happen without breaking installed users</li>
        </ul>
      </section>

      <section data-wide="true" className="store-app-section" aria-labelledby="submit-upcoming-title">
        <div className="store-warning">
          <strong id="submit-upcoming-title">Upcoming releases are curated, not submitted.</strong>
          <p>Maintainers add established projects or known, verified developers when a release is close enough to announce. An upcoming entry needs an availability date or a short availability note and is shown with a disabled install action until a package exists.</p>
        </div>
      </section>

      <section data-wide="true" className="store-app-section" aria-labelledby="submit-repo-title">
        <div className="store-install-band">
          <div className="store-install-band__copy">
            <span className="store-eyebrow">Package repository</span>
            <h2 id="submit-repo-title">The exact bytes live in one public place.</h2>
            <p>Release history, publication keys and the trust store are reviewable in the open. Downloads and updates resolve to GitHub, so every installation reads the same packages.</p>
          </div>
          <div className="store-submit-actions">
            <a className="rwds-button" data-variant="secondary" href="https://github.com/rumahl/apps">github.com/rumahl/apps</a>
            <SourceCopy value={sourceUrl()} label="Copy catalog URL" />
          </div>
        </div>
      </section>
    </div>

    <div className="store-trust">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 8.5-4-1-7-4.1-7-8.5V6Z" /><path d="m9 12 2 2 4-4" /></svg>
      <div>
        <strong>The storefront is yours to copy.</strong>
        <p>The Next.js storefront may be copied or self-hosted for another catalog. Everything is in the <a href="https://github.com/rumahl/store.rumahl.com">store implementation on GitHub</a>. The apps stay in one public package repository, which is what every installation reads.</p>
      </div>
    </div>

    <p className="store-fineprint">A signature is not a certification or a support promise. The review checks identity, integrity and listing honesty; it does not guarantee safe behaviour or continued maintenance.</p>
  </div>;
}

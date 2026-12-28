import type {Metadata} from "next";
import {SectionHead} from "@/components/SectionHead";
import {SourceCopy} from "@/components/SourceCopy";
import {sourceUrl} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Submit",
  description: "Submit a GitHub repository; the rumahl store bot prepares the app, then a maintainer tests and approves it.",
};

export default function SubmitPage() {
  return <div className="store-catalog">
    <header className="store-catalog-head">
      <h1>Submit<span>.</span></h1>
      <p className="store-catalog-lead">
        Bring something useful. Submit a public GitHub repository and the store bot prepares the rest:
        release, container image, listing, icon, signed first package and automatic updates. Every new app
        still lands as a reviewed pull request after a maintainer tests it in rumahl OS.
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
        <p>Start with the public GitHub repository of a container app. The bot resolves the latest stable release and image, fills the metadata and opens a reviewable pull request. Optional fields let you override the display name, app ID, version, summary, categories or test notes.</p>
        <ul className="store-feature-list">
          <li>A public GitHub repository and the ownership, rights and review confirmations</li>
          <li>Bot-generated listing, manifest, icon (or placeholder), README description and categories</li>
          <li>A digest-pinned first package signed by the curated store key in CI; no submitter key is needed</li>
          <li>Verified publishers can keep their own Ed25519 key: download <code>rumahl-package</code>, submit a signed registration request and sign releases themselves</li>
          <li>Automatic future updates from upstream releases, recorded per app</li>
          <li>A maintainer tests the app in rumahl OS and approves the exact commit before release</li>
          <li>Web or native apps can use the manual template and pull request path</li>
        </ul>
        <div className="store-submit-actions">
          <a className="rwds-button" data-variant="primary" href="https://github.com/rumahl/apps/issues/new?template=app-submission.yml">Open app issue</a>
          <a className="store-section-link" href="https://github.com/rumahl/apps/blob/main/CONTRIBUTING.md">Read the guide</a>
          <a className="store-section-link" href="https://github.com/rumahl/apps/blob/main/docs/signing-keys.md">Signing keys</a>
          <a className="store-section-link" href="https://rumahl.dev/docs/publisher-signing/">Publisher signing</a>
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
        <SectionHead id="submit-workflow-title" kicker="The workflow" title="Repository, prepared pull request, tested approval." />
        <ol className="store-workflow">
          <li>
            <span>01</span>
            <div>
              <strong>Open an issue</strong>
              <p>Give the public GitHub repository and check the ownership, distribution and review confirmations. Image, app ID, name, version, summary, description, categories and reviewer test notes are optional hints.</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>The bot prepares the app</strong>
              <p>It resolves the latest release and image, inspects ports and volumes, writes the listing, manifest, icon, screenshots and a signed first package, adds the app to automatic updates, validates everything and opens a pull request. Every detected value and warning is reported back on the issue.</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>Test, approve and publish</strong>
              <p>A maintainer installs the app in rumahl OS and tests launch, the main flow, permissions and uninstall, then comments <code>/approve-new-app &lt;head-sha&gt;</code> for the exact current commit. Only then can the pull request merge. After merge, the catalog workflow regenerates <code>store.json</code> and the package documents; the storefront reads them at runtime.</p>
            </div>
          </li>
        </ol>
        <p className="store-fineprint">The bot never merges a new app. Once listed, every stable upstream release is published to the store automatically, including major versions. Major-upgrade consent stays a rumahl OS automatic-update setting, so consenting on a device does not hold back the store catalog. The storefront needs no deployment per release.</p>
        <div className="store-warning">
          <strong>Issues and pull requests are public.</strong>
          <p>Never paste private keys, signing seeds, tokens or user data. Report a vulnerability through <a href="https://rumahl.com/security">rumahl.com/security</a> instead of a public issue.</p>
        </div>
      </section>

      <section data-wide="true" className="store-app-section" aria-labelledby="submit-review-title">
        <SectionHead id="submit-review-title" kicker="Review" title="What a maintainer checks." />
        <ul className="store-feature-list">
          <li>The upstream repository, developer, license, submitter and store signing identity</li>
          <li>The signed manifest, pinned image digest, port, volumes and update mapping</li>
          <li>Listing copy, icon, screenshots and categories against the package</li>
          <li>Launch, main flow, permission surface and uninstall in rumahl OS</li>
          <li>The explicit <code>/approve-new-app &lt;head-sha&gt;</code> approval tied to the tested commit</li>
          <li>That no private material is part of the release and revocation remains possible</li>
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

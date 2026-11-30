import Link from "next/link";

export default function NotFound() {
  return <section className="store-page-head store-page-head--center">
    <span className="rwds-eyebrow">404</span>
    <h1 className="rwds-heading" data-size="xl">This shelf is empty.</h1>
    <p className="rwds-text" data-size="lead">The app or theme is not in the current catalog. It may have been removed or the source may have changed.</p>
    <div className="store-page-actions">
      <Link className="rwds-button" data-variant="primary" href="/apps">Browse apps</Link>
      <Link className="rwds-button" data-variant="secondary" href="/">Store home</Link>
    </div>
  </section>;
}

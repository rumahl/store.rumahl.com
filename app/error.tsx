"use client";

import Link from "next/link";

export default function StoreError({reset}: {error: Error & {digest?: string}; reset: () => void}) {
  return <section className="store-page-head store-page-head--center">
    <span className="rwds-eyebrow">Catalog unavailable</span>
    <h1 className="rwds-heading" data-size="xl">The store could not load.</h1>
    <p className="rwds-text" data-size="lead">The public catalog is not reachable right now. The package repository may be unavailable, or this deployment is missing its catalog URL.</p>
    <div className="store-page-actions">
      <button className="rwds-button" data-variant="primary" type="button" onClick={() => reset()}>Try again</button>
      <Link className="rwds-button" data-variant="secondary" href="https://github.com/rumahl/apps">Open GitHub</Link>
    </div>
  </section>;
}

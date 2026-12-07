# store.rumahl.com

The public storefront and catalog API for rumahl OS.

This repository is the Next.js application. It does not store app binaries. It
reads the generated catalog from `rumahl/apps`, serves the storefront, and
proxies catalog media through its own origin so the OS Store can load icons and
screenshots under the source trust policy.

The web storefront uses RWDS, the rumahl wordmark and the rumahl.com type scale.
Its sticky header provides store navigation, search, device access and
appearance controls. The native Store in rumahl OS uses RUI. Both stores read
the same catalog, editorial data and media.

- **Public store:** <https://store.rumahl.com>
- **Catalog API:** <https://store.rumahl.com/api/catalog>
- **Package storage:** <https://github.com/rumahl/apps>
- **Store implementation:** this repository

## What it does

- Server-rendered catalog for apps and themes.
- The navigation bar searches the catalog. The catalog groups app rows by
  category and supports listing-type filters and sorting within each group.
- App and theme detail pages with an identity header, real screenshot gallery,
  version, source link, permissions, release notes and install handoff.
- The app metadata strip links to the developer’s publisher index and
  lists the account that submitted the listing.
- App detail pages show a horizontal preview gallery and a full-screen viewer
  with thumbnails, arrow controls, and keyboard navigation. App cards and
  detail pages derive their accent color from the app icon.
- The spotlight, app previews, and app screenshot carousel advance after six
  seconds in view, with progress indicators and playback controls.
- App detail pages show the current release and its notes. Catalog entries can
  optionally include a `versionHistory` array, newest first. Each entry has
  `version`, optional `releaseNotes`, and optional `publishedAt` in
  `YYYY-MM-DD` format.
- App listings can also supply `systemRequirements` as text or a list,
  `permissions`, `supportedArchitectures`, `dependencies`, and `integrations`
  as lists of strings, and `license` as text. The page shows the fields supplied
  by the catalog under the app description.
- Discover starts with categories and an app spotlight. Its layout and
  app order change daily at midnight in Europe/Berlin. The active feature
  supplies the blurred backdrop. Discover also shows installable apps, a
  horizontal rail of app previews, collections, and themes.
  The full catalog at `/apps` shows package status and runtime on each card.
- Every collection has its own page under `/collections/<id>` with a short
  editorial intro and a curated reading order, plus an index at `/collections`.
- Every category has its own page under `/categories/<slug>` with installable
  and example listings, related collections and the other categories.
- `/themes` is theme-specific: mode and style filters, light and dark counts,
  the collection of published themes, and a short contract note that separates
  themes from apps. Themes keep their own detail pages under `/themes/<id>`.
- Example listings open the OS Store and link to project instructions in their
  details.
- One install action that adapts to the browser: without a saved OS address it
  reads `Get it on rumahl OS` and asks for the address; with a saved address it
  reads `Install`, shows the target and redirects automatically. Apps open
  `/app/store?app=<id>`; themes open the OS theme manager. The public catalog is
  preinstalled in rumahl OS; the website never installs a package directly.
- `GET /api/catalog` for rumahl OS and other catalog clients.
- `GET /media?url=…` for same-origin icons and screenshots from the public
  package repository.
- `GET /api/health` for deployment health checks.

There is no database, no session, no account and no install endpoint. The OS
Store performs verification, consent, installation and updates.

## Architecture

```
apps repo (github.com/rumahl/apps)
  └─ store.json, package documents, theme packages
        │
        ├─ raw.githubusercontent.com for package bytes
        └─ store.rumahl.com/api/catalog for the public catalog
              ├─ /apps, /themes, /apps/[id], /themes/[id]
              ├─ /publishers/[slug] for all apps by one publisher
              └─ /media proxy for same-origin catalog artwork
```

The catalog API rewrites repository media URLs to `/media?url=…`. Package URLs
remain absolute GitHub URLs, so downloads and updates do not pass through this
application.

The public catalog also carries a `showcase` list and `showcaseEditorial`
discovery content from `rumahl/apps`. These are real projects shown as example
listings for the web storefront. They are kept separate from the signed `apps`
array, are labelled in the UI (`Example`, `Not packaged`, `Project example`) and
are ignored by the OS installer. The API exposes them as `showcaseApps` and
`showcaseEditorial`. Showcase entries can provide several real screenshots and
`"screenshotAspect": "portrait"` for phone captures. `submittedBy` names the
account that uploaded the listing separately from `publisher`; publisher pages
at `/publishers/<slug>` list every app from that publisher.

## Run locally

```sh
pnpm install
pnpm dev
```

During development the app uses `data/demo-store.json` when the remote catalog is
not available. Set `CATALOG_FILE` to use a local generated catalog explicitly:

```sh
CATALOG_FILE=../apps/store.json pnpm dev
```

Useful environment variables:

```sh
CATALOG_URL=https://raw.githubusercontent.com/rumahl/apps/main/store.json
STORE_SOURCE_URL=https://store.rumahl.com/api/catalog
# CATALOG_GITHUB_TOKEN=github_pat_read_only_contents
# CATALOG_FILE=./data/demo-store.json
# STORE_DEMO=1
```

`STORE_DEMO=1` allows the checked-in demo catalog in production builds. Do not
use it for the public deployment.

## Catalog changes vs. store builds

`store.rumahl.com` is one Next.js application. App detail pages are a single
dynamic route (`app/apps/[id]/page.tsx` with `force-dynamic`); the catalog is
read at request time by `getCatalog()`. A new app, version, icon, screenshot or
release note is **data**, not code, so the storefront does **not** need to be
rebuilt or redeployed for it.

- **Default remote catalog:** the app fetches
  `https://raw.githubusercontent.com/rumahl/apps/main/store.json`. Without a
  token it caches the raw file for five minutes. Set
  `CATALOG_GITHUB_TOKEN` (or `GITHUB_TOKEN`) to a read-only token with
  **Contents: read** on `rumahl/apps`; the store then reads the GitHub contents
  API instead, which refreshes every 60 seconds, and keeps its own fetch cache
  for 30 seconds. Responses carry `Cache-Control: max-age=60,
  stale-while-revalidate=120`. A new release appears within that window; a
  deployment is not required.
- **Self-hosted `CATALOG_FILE`:** a local Node deployment can read the generated
  file directly. The next request after the file changes sees the new app.
- **Never bake the catalog into the build.** A deployment that inlines
  `store.json` would have to be rebuilt for every app; read it at runtime
  instead.

Rebuild and redeploy the store only when its own code, styles, dependencies or
catalog schema change. The app's container image is built in the app's own
repository and referenced by digest; the storefront never compiles an app.

## Deployment shapes

- **Vercel (current host):** import `rumahl/store.rumahl.com` as a Next.js
  project. No build variables are required; `CATALOG_URL` may pin a different
  public catalog. `CATALOG_FILE` is not available on serverless hosts. A static
  export is not supported: the store needs server rendering and the media proxy.
- **Self-hosted Node:** `pnpm install --frozen-lockfile && pnpm build &&
  pnpm start` behind HTTPS. `CATALOG_FILE` may point at a local `rumahl/apps`
  checkout; otherwise the default remote catalog is used.
- **CDN:** respect the catalog cache headers, or purge the edge when a release
  must be visible immediately.

## Build

```sh
pnpm typecheck
pnpm build
pnpm start
```

The app is intentionally small: Next.js App Router, React Server Components and
plain CSS. RWDS supplies the token and component layer; `app/store.css` adds the
store layout. Embla powers the screenshot carousel. There is no UI framework,
icon package, database or analytics dependency. Local preview artwork lives under `public/demo`; production media is
loaded from the package repository through `/media`.

## API

### Install handoff

The app and theme primary action reads `Get it on rumahl OS` until a device
address is saved. The modal asks for the local origin, stores it under
`rumahl.store.osOrigin` and redirects. Once an address is saved, the action reads
`Install`, opens a short redirect modal and navigates automatically:

```text
https://<device>/app/store?app=<app-id>
https://<device>/settings/display/themes
```

The Store app opens the matching app page. If the app is not present in the
catalog, it falls back to a search for the id. Themes open the OS theme manager.
The website cannot add sources or install packages; those actions stay in
rumahl OS. Changing or forgetting the address in the header updates every
install action on the page.

### `GET /api/catalog`

Returns `storeVersion: 1` with `apps`, `themes`, the optional `editorial` block
and the optional `showcaseApps` / `showcaseEditorial` blocks. App entries in
`apps` are compatible with rumahl OS and are the only entries the OS installer
uses. `themes` and the showcase blocks are additional storefront data; the OS app
installer ignores unknown fields.

`editorial` carries the shared hero, the ordered featured app ids and the three
collections. Both the web storefront and the native RUI Store use it. If a
custom source omits `editorial`, each presentation derives a hero and
collections from the catalog.

Media URLs are relative to this origin:

```json
{
  "id": "com.example.notes",
  "iconUrl": "/media?url=https%3A%2F%2Fraw.githubusercontent.com%2Frumahl%2Fapps%2Fmain%2Fapps%2F...",
  "packageUrl": "https://raw.githubusercontent.com/rumahl/apps/main/packages/com.example.notes/1.0.0.package.json"
}
```

### `GET /media?url=…`

Only `raw.githubusercontent.com/rumahl/apps/…` is accepted. Redirects are
rejected, responses are limited to 8 MiB, and only PNG, JPEG, WebP, GIF and AVIF
are served. This keeps the endpoint from becoming a general proxy.

### `GET /api/health`

Returns service status and whether a catalog source is configured. It never
returns secret values.

## Deployment

The app needs Node.js 22.14 or newer and outbound HTTPS access to
`raw.githubusercontent.com`.

**Vercel:** import this repository as a Next.js project. The default catalog is
the public `rumahl/apps` raw catalog; set `CATALOG_URL` only to override it. Set
`CATALOG_GITHUB_TOKEN` to a read-only GitHub token for one-minute catalog
freshness; without it the raw CDN can lag up to five minutes. Do not set
`CATALOG_FILE` on Vercel.

**Self-hosted Node:**

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

For a local catalog checkout, set `CATALOG_FILE=/path/to/apps/store.json`;
otherwise the remote default is used. `STORE_SOURCE_URL` controls the install
handoff shown on app pages.

Health check: `GET /api/health` (catalog configured) or `GET /api/catalog`
(catalog content). The origin must be reachable from the public hostname;
Cloudflare error 522 means the deployment is down, and
`catalogConfigured: false` means the catalog source cannot be read.

## Security

- No package verification is reimplemented here. The OS verifies signatures and
  digests against its trust store.
- The media proxy uses an exact allowlist; it does not accept arbitrary URLs.
- The catalog is treated as untrusted input and normalized with bounded fields.
- The catalog is shared with the native RUI Store; the visual layer is not.
  Neither design system is merged into the other.
- No shell, install or update endpoint exists on this domain.
- Report vulnerabilities through <https://rumahl.com/security>.

A signed package is not a certification, a review or a support promise.

/**
 * Verified GitHub identity for a listing.
 *
 * This is a maintainer annotation (`developerVerified` in the catalog), not a
 * certification. The icon is a custom SVG so it reads as one store badge
 * instead of a text checkmark.
 */
export function VerifiedIcon({size = 16, className}: {size?: number; className?: string}) {
  return <svg
    className={className}
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M12 2.15l2.28 1.52 2.74-.22 1.2 2.48 2.36 1.4-.42 2.72.93 2.58-1.99 1.9-.88 2.62-2.72.39-2.04 1.84-2.46-1.22-2.74.22-1.2-2.48-2.36-1.4.42-2.72-.93-2.58 1.99-1.9.88-2.62 2.72-.39z"
      fill="currentColor"
      fillOpacity=".16"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M8.15 12.05l2.5 2.5 5.3-5.3"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>;
}

export function VerifiedBadge({
  org,
  compact = false,
  short = false,
}: {
  org?: string | null;
  compact?: boolean;
  short?: boolean;
}) {
  const label = `GitHub account verified${org ? ` · member of ${org}` : ""}`;
  if (compact) {
    return <span className="verified-badge verified-badge--compact" title={label}>
      <VerifiedIcon size={15} />
      <span className="visually-hidden">{label}</span>
    </span>;
  }
  return <span className="verified-badge" title={label}>
    <VerifiedIcon size={short ? 15 : 17} />
    <span>{short ? "GitHub verified" : label}</span>
  </span>;
}

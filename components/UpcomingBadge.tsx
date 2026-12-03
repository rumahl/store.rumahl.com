/** Compact upcoming-release marker; the full label stays in the tooltip and
 * screen-reader text so a long title keeps its space. */
export function UpcomingBadge({overlay = false}: {overlay?: boolean}) {
  return <span className={`upcoming-badge${overlay ? " upcoming-badge--overlay" : ""}`} title="Upcoming release">
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </svg>
    <span className="visually-hidden">Upcoming release</span>
  </span>;
}

/** A shield for a package whose signature the OS can verify. Unsigned packages
 *  are allowed; the badge then says so instead of implying verification. */
export function SignedBadge({signed, compact = false}: {signed: boolean; compact?: boolean}) {
  const label = signed ? "Signed package" : "Unsigned package";
  return <span className={`signed-badge${signed ? "" : " signed-badge--unsigned"}`} title={label} aria-label={label}>
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 8.5-4-1-7-4.1-7-8.5V6Z" />
      {signed ? <path d="m9 12 2 2 4-4" /> : <path d="M12 8.5v4.5" />}
      {signed ? null : <circle cx="12" cy="16" r="0.6" fill="currentColor" stroke="none" />}
    </svg>
    {compact ? null : <span>{signed ? "Signed" : "Unsigned"}</span>}
  </span>;
}

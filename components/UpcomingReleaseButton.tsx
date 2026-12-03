/** Disabled install action for a curated upcoming release. The availability
 * date and countdown live in the metadata row so the action stays level with
 * the report button. */
export function UpcomingReleaseButton() {
  return <button type="button" className="rwds-button" data-variant="secondary" disabled aria-disabled="true">
    Get it on rumahl OS
  </button>;
}

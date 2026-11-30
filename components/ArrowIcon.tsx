export function ArrowIcon({diagonal = false, className}: {diagonal?: boolean; className?: string}) {
  return <svg className={className} viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={diagonal ? "M5 15 15 5M7 5h8v8" : "M4 10h12m-5-5 5 5-5 5"} />
  </svg>;
}

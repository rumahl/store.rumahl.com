import {ArrowIcon} from "@/components/ArrowIcon";
import Link from "next/link";

export function SectionHead({title, kicker, action, actionHref, id}: {
  title: string;
  kicker?: string;
  action?: string;
  actionHref?: string;
  id?: string;
}) {
  return <div className="store-section-head">
    <div>
      {kicker ? <span className="store-eyebrow">{kicker}</span> : null}
      <h2 id={id}>{title}</h2>
    </div>
    {action && actionHref ? <Link href={actionHref} className="store-section-link">{action}<ArrowIcon /></Link> : null}
  </div>;
}

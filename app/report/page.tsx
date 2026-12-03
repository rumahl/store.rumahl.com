import type {Metadata} from "next";
import Link from "next/link";
import {ReportForm} from "@/components/ReportForm";

export const metadata: Metadata = {
  title: "Report an app — rumahl store",
  description: "Report an app, install problem or security issue in the rumahl store. Email is enough; a GitHub account is optional.",
  robots: {index: false, follow: false},
};

function read(value: string | string[] | undefined, limit: number): string {
  return ((Array.isArray(value) ? value[0] : value) ?? "").trim().slice(0, limit);
}

export default async function ReportPage({searchParams}: {searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const params = await searchParams;
  const appId = read(params.app, 255);
  const title = read(params.title, 120);
  const pageUrl = appId ? `https://store.rumahl.com/apps/${encodeURIComponent(appId)}` : "https://store.rumahl.com";
  return <>
    <nav className="store-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Store</Link><span>/</span><Link href="/apps">Apps</Link><span>/</span><span>Report</span>
    </nav>
    <section className="store-page-head">
      <span className="store-eyebrow">Report</span>
      <h1>Report an app.</h1>
      <p>Use this for a misleading app, a policy or trademark problem, or an install that does not work. Email is enough; you do not need a GitHub account.</p>
    </section>
    <section className="store-section store-section--tight">
      <ReportForm appId={appId || undefined} title={title || undefined} pageUrl={pageUrl} />
    </section>
  </>;
}

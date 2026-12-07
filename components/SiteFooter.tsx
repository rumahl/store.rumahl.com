import Link from "next/link";
import {BrandLogo} from "@/components/BrandLogo";
import {ReportDialog} from "@/components/ReportDialog";

export function SiteFooter() {
  return <footer className="store-footer">
    <div className="store-footer__inner">
      <div className="store-footer__brand">
        <div className="store-footer__brandline">
          <BrandLogo className="store-footer__wordmark" />
          <span className="store-brand__sub">store</span>
        </div>
        <p>Signed apps and themes for <a href="https://www.rumahl.com/">rumahl OS</a>.</p>
      </div>
      <div className="store-footer__links">
        <div>
          <strong>Store</strong>
          <Link href="/">Discover</Link>
          <Link href="/apps">Apps</Link>
          <Link href="/services">Services</Link>
          <Link href="/themes">Themes</Link>
          <Link href="/submit">Submit</Link>
        </div>
        <div>
          <strong>Source</strong>
          <a href="https://github.com/rumahl/apps">Package repository</a>
          <a href="https://github.com/rumahl/store.rumahl.com">Store implementation</a>
          <a href="https://rumahl.dev/docs/runtime-kinds/">Runtime status</a>
        </div>
        <div>
          <strong>Trust & legal</strong>
          <a href="https://rumahl.dev/docs/certification/">Signatures & trust</a>
          <a href="https://rumahl.dev/docs/review/">Review & release</a>
          <a href="https://rumahl.com/security">Security</a>
          <ReportDialog variant="footer" />
          <a href="https://www.rumahl.com/legal/impressum">Imprint</a>
          <a href="https://www.rumahl.com/legal/privacy">Privacy</a>
          <a href="https://www.rumahl.com/legal/rumahlos/privacy">rumahl OS privacy</a>
        </div>
      </div>
    </div>
    <div className="store-footer__base">
      <span>Public catalog: <code>store.rumahl.com/api/catalog</code></span>
      <span>A signature is not a certification.</span>
    </div>
  </footer>;
}

import Link from "next/link";
import { MobileNavigation } from "./mobile-navigation";
import { primaryNavigationLinks } from "./navigation-links";

export function SiteHeader() {
  return (
    <header className="refi-nav">
      <div className="refi-container refi-nav-inner">
        <Link className="refi-brand" href="/" aria-label="REFI Foundation home"><span className="refi-mark">R</span><span>REFI FOUNDATION</span></Link>
        <nav className="refi-nav-links" aria-label="Primary navigation">
          {primaryNavigationLinks.map(({ href, label, emphasis }) => (
            <Link key={href} className={emphasis ? "refi-support" : undefined} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <MobileNavigation />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="refi-footer">
      <div className="refi-container refi-footer-grid refi-grid-12">
        <div className="refi-col-6"><div className="refi-brand"><span className="refi-mark">R</span><span>REFI FOUNDATION</span></div><p className="refi-tagline">RAISING • EMPOWERING • TRANSFORMING LIVES.</p><p>A community-focused foundation working to expand opportunity and strengthen lives through practical action.</p></div>
        <div className="refi-col-3"><h4>Explore</h4><p><Link href="/about">About</Link><br /><Link href="/our-work">Our Work</Link><br /><Link href="/impact">Impact</Link><br /><Link href="/stories">Stories</Link><br /><Link href="/matches">Live Matches</Link><br /><Link href="/play">Play for Impact</Link></p></div>
        <div className="refi-col-3"><h4>Act</h4><p><Link href="/fundraise">Fundraise</Link><br /><Link href="/get-involved">Get involved</Link><br /><Link href="/donate">Donate</Link><br /><a href="mailto:hello@refifoundation.org">Email the Foundation</a></p></div>
      </div>
      <div className="refi-container refi-footer-bottom">© 2026 REFI Foundation. Built around people, opportunity and measurable action.</div>
    </footer>
  );
}

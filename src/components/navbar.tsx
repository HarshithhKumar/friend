import Link from "next/link";
import type { SessionUser } from "@/lib/auth";
import { DashboardNavigation } from "./dashboard-navigation";
import { PullUpLogo } from "./pullup-logo";
import { PwaInstall } from "./pwa-install";
import { ThemeToggle } from "./theme-toggle";

export function Navbar({ user }: { user: SessionUser | null }) {
  if (user) return <DashboardNavigation user={user} />;
  return (
    <header className="v3-public-header">
      <div className="v3-public-header-inner">
        <Link href="/" aria-label="PullUp home" className="v3-brand"><PullUpLogo size={38} /><span>pullup</span></Link>
        <nav className="v3-public-links" aria-label="Public navigation">
          <Link href="/plans">Plans</Link>
          <Link href="/groups">Groups</Link>
          <Link href="/availability">Availability</Link>
          <Link href="/sports">Sports</Link>
        </nav>
        <div className="v3-app-actions">
          <ThemeToggle />
          <Link href="/login" className="v3-public-login">Log in</Link>
          <Link href="/register" className="v3-action v3-public-signup">Sign up</Link>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="v3-footer">
      <div className="v3-footer-inner">
        <Link href="/" className="v3-brand"><PullUpLogo size={32}/><span>pullup</span></Link>
        <p>Less planning. More showing up.</p>
        <PwaInstall />
        <nav aria-label="Footer navigation">
          <Link href="/plans">Your plans</Link>
          <Link href="/help">Help</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}

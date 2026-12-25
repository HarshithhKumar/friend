import Link from "next/link";
import type { SessionUser } from "@/lib/auth";
import { DashboardNavigation } from "./dashboard-navigation";
import { PullUpLogo } from "./pullup-logo";
import { ThemeToggle } from "./theme-toggle";

export function Navbar({ user }: { user: SessionUser | null }) {
  if (user) return <DashboardNavigation user={user} />;
  return (
    <header className="site-header sticky top-0 z-50 border-b border-[#24382B]/10 bg-[#FBFAF5] text-[#24382B]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label="pullup home"
          className="flex items-center gap-2.5"
        >
          <PullUpLogo size={40} />
          <span className="text-xl font-extrabold tracking-tight text-[#24382B]">
            pullup
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-[#526455] md:flex">
          <Link className="hover:text-[#24382B]" href="/plans">
            My plans
          </Link>
          <Link className="hover:text-[#24382B]" href="/groups">
            Groups
          </Link>
          <Link className="hover:text-[#24382B]" href="/availability">
            Availability
          </Link>
          <Link className="hover:text-[#24382B]" href="/sports">
            Sports games
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="px-3 py-2 text-sm font-semibold text-[#526455]"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-[10px] bg-[#D3F153] px-4 py-2.5 text-sm font-bold text-[#24382B]"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[#24382B]/10 bg-[#24382B] text-[#F5F4ED]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs sm:px-6">
        <p>
          <b className="text-[#D3F153]">pullup</b> · Make it out of the group chat.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/plans" className="hover:text-white">
            Your plans
          </Link>
          <Link href="/help" className="hover:text-white">
            Help
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}

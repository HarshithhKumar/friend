"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleUserRound, Clock3, Compass, ReceiptIndianRupee, CheckSquare, Plus, Trophy, Users } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { PullUpLogo } from "./pullup-logo";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/plans", label: "Plans", icon: CalendarDays },
  { href: "/availability", label: "Availability", icon: Clock3 },
  { href: "/groups", label: "Groups", icon: Users },
  { href: "/sports", label: "Sports", icon: Trophy },
  { href: "/discover", label: "Explore", icon: Compass },
  { href: "/expenses", label: "Expenses", icon: ReceiptIndianRupee },
  { href: "/checklist", label: "Checklist", icon: CheckSquare },
  { href: "/account", label: "Account", icon: CircleUserRound },
];

export function DashboardNavigation({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const dock = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = dock.current;
    const selected = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !selected || nav.scrollWidth <= nav.clientWidth) return;
    const left = selected.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
    const target = left - (nav.clientWidth - selected.offsetWidth) / 2;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
    nav.scrollTo({ left: target, behavior: reduced ? "instant" : "smooth" });
  }, [pathname]);
  return (
    <header className="v3-app-header">
      <div className="v3-app-header-inner">
        <Link href="/" className="v3-brand" aria-label="PullUp home">
          <PullUpLogo size={36} /><span>pullup</span>
        </Link>
        <div className="v3-app-actions">
          <ThemeToggle />
          <Link href="/account" className="v3-user" aria-label={`Account: ${user.name}`}>
            <span>{user.name.charAt(0).toUpperCase()}</span><b>{user.name}</b>
          </Link>
          <Link href="/plans/new" className="v3-action v3-nav-create" aria-label="Create a plan">
            <Plus aria-hidden="true" size={20} /><span>New plan</span>
          </Link>
        </div>
      </div>
      <nav ref={dock} className="v3-app-dock" aria-label="Main navigation">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`) || (href === "/discover" && (pathname === "/games" || pathname.startsWith("/games/")));
          return (
            <Link href={href} key={href} className="v3-dock-link" aria-current={active ? "page" : undefined}>
              <Icon aria-hidden="true" size={19} /><span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

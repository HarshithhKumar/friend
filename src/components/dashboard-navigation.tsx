"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CircleUserRound,
  Clock3,
  Plus,
  Trophy,
  Users,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { PullUpLogo } from "./pullup-logo";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/plans", label: "My plans", icon: CalendarDays },
  { href: "/groups", label: "The gang", icon: Users },
  { href: "/availability", label: "Availability", icon: Clock3 },
  { href: "/sports", label: "Sports", icon: Trophy },
];

function NavigationLinks({ pathname }: { pathname: string }) {
  return (
    <>
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            data-active={active}
            className="dashboard-nav-link"
          >
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
            {label}
          </Link>
        );
      })}
    </>
  );
}

export function DashboardNavigation({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  return (
    <>
      <aside className="dashboard-sidebar">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2">
          <PullUpLogo size={40} />
          <span className="text-xl font-bold tracking-tight text-[#24382B]">
            pullup
          </span>
        </Link>
        <Link
          href="/plans/new"
          className="mb-7 flex items-center justify-center gap-2 rounded-[10px] bg-[#24382B] px-4 py-3 text-sm font-semibold text-[#F5F4ED] transition-colors hover:bg-[#354D3C]"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Cook up a plan
        </Link>
        <nav aria-label="Main navigation" className="space-y-1">
          <NavigationLinks pathname={pathname} />
        </nav>
        <Link
          href="/account"
          data-active={pathname === "/account"}
          aria-current={pathname === "/account" ? "page" : undefined}
          className="dashboard-nav-link mt-7 border-t border-[#24382B]/10 pt-5"
        >
          <CircleUserRound aria-hidden="true" className="h-[18px] w-[18px]" />
          Account
        </Link>
        <div className="mt-4 px-2">
          <ThemeToggle />
        </div>
        <div className="absolute inset-x-4 bottom-5 border-t border-[#24382B]/10 pt-4">
          <p className="truncate px-2 text-sm font-semibold text-[#24382B]">
            {user.name}
          </p>
          <p className="truncate px-2 pt-1 text-xs text-[#657267]">
            {user.email}
          </p>
        </div>
      </aside>
      <header className="dashboard-mobile-header">
        <Link href="/" className="flex items-center gap-2 font-bold text-[#24382B]">
          <PullUpLogo size={32} />
          pullup
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/account"
            className="max-w-[35vw] truncate text-sm font-medium text-[#526455]"
          >
            {user.name}
          </Link>
        </div>
      </header>
      <nav aria-label="Mobile navigation" className="dashboard-mobile-nav">
        {links.slice(0, 2).map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center gap-1 py-1 text-[10px] font-semibold ${active ? "text-[#24382B]" : "text-[#69766A]"}`}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
        <Link
          href="/plans/new"
          aria-label="Create a plan"
          className="flex flex-col items-center gap-1 py-1 text-[10px] font-semibold text-[#24382B]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D3F153]">
            <Plus aria-hidden="true" className="h-4 w-4" />
          </span>
          Create
        </Link>
        {links.slice(2).map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center gap-1 py-1 text-[10px] font-semibold ${active ? "text-[#24382B]" : "text-[#69766A]"}`}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

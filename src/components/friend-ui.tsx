"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Copy,
  MapPin,
  Plus,
  Users,
  Wallet,
} from "lucide-react";
export const cx = (...values: (string | boolean | undefined)[]) =>
  values.filter(Boolean).join(" ");
export const INR = (paise: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(paise / 100);
export const dateTime = (value: string | Date) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
export class RequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "RequestError";
  }
}
export async function requestJSON<T = Record<string, unknown>>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new RequestError(body.error || "Something went wrong", response.status);
  return body as T;
}
export function FriendShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("friend min-h-[calc(100vh-64px)]", className)}>
      <div className="friend-ambient" />
      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
        {children}
      </div>
    </div>
  );
}
export function FriendTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="friend-eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
export function FriendButton({
  children,
  variant = "primary",
  ...props
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      {...props}
      className={cx(
        "friend-btn",
        variant === "primary"
          ? "friend-btn-primary"
          : variant === "secondary"
            ? "friend-btn-secondary"
            : "friend-btn-ghost",
        props.className,
      )}
    >
      {children}
    </button>
  );
}
export function FriendLink({
  children,
  href,
  muted = false,
}: {
  children: React.ReactNode;
  href: string;
  muted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cx(
        "friend-btn",
        muted ? "friend-btn-secondary" : "friend-btn-primary",
      )}
    >
      {children}
      <ArrowRight className="h-4 w-4" />
    </Link>
  );
}
export function FriendStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof Users;
}) {
  return (
    <div className="friend-card p-4">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8EBE1] text-[#24382B]">
        <Icon aria-hidden="true" className="h-4 w-4" />
      </div>
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs font-medium text-slate-400">{label}</p>
    </div>
  );
}
export function CopyLink({
  url,
  label = "Copy invite link",
}: {
  url: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="friend-btn friend-btn-secondary"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          prompt("Copy this link", url);
        }
      }}
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? "Copied!" : label}
    </button>
  );
}
export const icons = { CalendarDays, Clock3, MapPin, Plus, Users, Wallet };

"use client";
import { PullupSkeleton } from "@/components/pullup-skeleton";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  CloudRain,
  ExternalLink,
  MapPin,
  Plus,
  Share2,
  Users,
  Wallet,
  X,
  RefreshCw,
  ClipboardList,
} from "lucide-react";
import {
  FriendShell,
  FriendButton,
  CopyLink,
  INR,
  dateTime,
  requestJSON,
  cx,
} from "./friend-ui";
import { weeklyMatches } from "@/lib/friend-schedule";
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
} from "@vis.gl/react-google-maps";
import {
  getGoogleMapsClientKey,
  getConfiguredMapId,
} from "@/lib/google-config";
type Member = {
  userId: string;
  status: string;
  user: {
    id: string;
    name: string;
    avatarUrl: string | null;
    upiId?: string | null;
  };
};
type Vote = { userId: string; choice: "YES" | "MAYBE" | "NO" };
type Option = {
  id: string;
  startsAt: string;
  endsAt: string;
  votes: Vote[];
  yes: number;
  maybe: number;
  no: number;
  notVoted: number;
  score: number;
};
type Expense = {
  id: string;
  title: string;
  amountPaise: number;
  payerId: string;
  createdAt: string;
  shares: { userId: string; amountPaise: number }[];
};
type Settlement = {
  id: string;
  fromId: string;
  toId: string;
  amountPaise: number;
  status: string;
  reference: string | null;
  createdAt: string;
};
type Item = {
  id: string;
  creatorId: string;
  claimedById: string | null;
  label: string;
  done: boolean;
};
type Plan = {
  id: string;
  title: string;
  description?: string | null;
  kind: string;
  status: string;
  ownerId: string;
  owner: { id: string; name: string };
  inviteToken?: string;
  durationMinutes: number;
  minAttendees: number;
  maxAttendees: number;
  selectedOptionId: string | null;
  backupOptionId: string | null;
  startWindow: string;
  endWindow: string;
  placeName?: string | null;
  placeAddress?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  budgetPaise?: number | null;
  backupNote?: string | null;
  autoConfirm: boolean;
  members: Member[];
  options: Option[];
  expenses: Expense[];
  settlements: Settlement[];
  items: Item[];
};
import { equalSplit, type MemberLedger } from "@/lib/friend-math";

type Ledger = {
  balances: Record<string, number>;
  memberTotals: Record<string, MemberLedger>;
  transfers: { fromId: string; toId: string; amountPaise: number }[];
  totalSpentPaise: number;
};
type Detail =
  | {
      plan: Plan;
      ledger: Ledger;
      userId: string;
      midpoint?: { lat: number; lng: number; count: number } | null;
      preview?: false;
    }
  | {
      preview: true;
      waitlisted?: boolean;
      plan: {
        id: string;
        title: string;
        kind: string;
        description?: string;
        owner: { name: string };
        maxAttendees: number;
        memberCount: number;
        status: string;
      };
    };
type Tab = "time" | "place" | "money" | "checklist";
const money = (value: string) => Math.round(Number(value) * 100);
function displayName(members: Member[], id: string) {
  return members.find((m) => m.userId === id)?.user.name || "Member";
}
function uiError(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}
export function FriendPlanDetail({ id, initialTab = "time", invite = "" }: { id: string; initialTab?: Tab; invite?: string }) {
  const [detail, setDetail] = useState<Detail | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [tab, setTab] = useState<Tab>(initialTab);
  const [votes, setVotes] = useState<Record<string, "YES" | "MAYBE" | "NO">>(
    {},
  );
  const refresh = useCallback(async () => {
    const data = await requestJSON<Detail>(
      `/api/friend/plans/${id}${invite ? `?invite=${encodeURIComponent(invite)}` : ""}`,
    );
    setDetail(data);
    if (!data.preview) {
      const mine: typeof votes = {};
      for (const option of data.plan.options) {
        const choice = option.votes.find(
          (v) => v.userId === data.userId,
        )?.choice;
        if (choice) mine[option.id] = choice;
      }
      setVotes(mine);
    }
    return data;
  }, [id, invite]);
  useEffect(() => {
    Promise.resolve()
      .then(refresh)
      .catch((e) => setError(uiError(e)))
      .finally(() => setLoading(false));
  }, [refresh]);
  async function action(
    url: string,
    method: "POST" | "PATCH" | "PUT" | "DELETE",
    body?: object,
  ) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJSON(url, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });
      const previousStatus =
        detail && !detail.preview ? detail.plan.status : undefined;
      const updated = await refresh();
      setNotice(
        previousStatus === "POLLING" &&
          !updated.preview &&
          updated.plan.status === "CONFIRMED"
          ? "Rare squad W."
          : "Saved successfully. Your group is up to date.",
      );
      return true;
    } catch (e) {
      setError(uiError(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <FriendShell>
        <PullupSkeleton label="Opening your plan..." variant="detail" />
      </FriendShell>
    );
  if (!detail)
    return (
      <FriendShell>
        <div className="friend-card p-10">
          <h1 className="text-xl text-white">Couldn&apos;t open the plan</h1>
          <p className="mt-3 text-slate-400">{error}</p>
          <Link
            className="friend-btn friend-btn-secondary mt-6"
            href={`/login?next=${encodeURIComponent(typeof window === "undefined" ? `/plans/${id}` : window.location.pathname + window.location.search)}`}
          >
            Sign in or register to join
          </Link>
        </div>
      </FriendShell>
    );
  if (detail.preview) {
    const d = detail.plan;
    return (
      <FriendShell>
        <Link
          href="/plans"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[#536747]"
        >
          <ArrowLeft className="h-4 w-4" /> My plans
        </Link>
        <div className="friend-card mx-auto max-w-xl p-9 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[10px] bg-[#E8EBE1] text-3xl">
            🎉
          </div>
          <p className="friend-eyebrow mt-5">
            {detail.waitlisted
              ? "You are on the waitlist"
              : "You&apos;re invited!"}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">{d.title}</h1>
          <p className="mt-4 text-slate-400">
            Organized by {d.owner.name} · {d.memberCount} / {d.maxAttendees}{" "}
            friends
          </p>
          <p className="mt-3 text-slate-300">{d.description}</p>
          {error && <p className="friend-error mt-5">{error}</p>}
          <div className="mt-8">
            {detail.waitlisted ? (
              <div>
                <p className="mb-4 text-sm text-amber-300">
                  This plan is full. You will be promoted automatically if
                  someone leaves.
                </p>
                <FriendButton
                  disabled={busy}
                  onClick={() => refresh().catch((e) => setError(uiError(e)))}
                >
                  Check my status
                </FriendButton>
              </div>
            ) : (
              <FriendButton
                disabled={busy}
                onClick={() =>
                  action(`/api/friend/plans/${id}/join`, "POST", { invite })
                }
              >
                <Users className="h-4 w-4" /> Join this plan
              </FriendButton>
            )}
          </div>
        </div>
      </FriendShell>
    );
  }
  const { plan, ledger, userId } = detail;
  const members = plan.members.filter((v) => v.status === "JOINED");
  const owner = plan.ownerId === userId;
  const groups = new Map<string, Option[]>();
  for (const option of plan.options) {
    const key = new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(new Date(option.startsAt));
    groups.set(key, [...(groups.get(key) || []), option]);
  }
  const selected = plan.options.find((v) => v.id === plan.selectedOptionId);
  async function applyWeekly() {
    try {
      const r = await requestJSON<{
        blocks: { weekday: number; startMinute: number; endMinute: number }[];
      }>("/api/friend/availability");
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const next: { [key: string]: "YES" | "MAYBE" | "NO" } = {};
      for (const slot of plan.options) {
        if (
          weeklyMatches(
            new Date(slot.startsAt),
            plan.durationMinutes,
            r.blocks,
            timezone,
          )
        )
          next[slot.id] = "YES";
      }
      setVotes(next);
      setNotice("Weekly availability applied. Click Save votes to share it.");
    } catch (e) {
      setError(uiError(e));
    }
  }
  function calendarLink() {
    if (!selected) return "#";
    const start = new Date(selected.startsAt)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
    const end = new Date(selected.endsAt)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(plan.title)}&dates=${start}/${end}&details=${encodeURIComponent(plan.description || "")}&location=${encodeURIComponent(plan.placeAddress || plan.placeName || "")}`;
  }
  const tabs: { id: Tab; name: string; icon: typeof Clock3 }[] = [
    { id: "time", name: "Find a time", icon: Clock3 },
    { id: "place", name: "Pick a place", icon: MapPin },
    { id: "money", name: "Split money", icon: Wallet },
    { id: "checklist", name: "Checklist", icon: ClipboardList },
  ];
  return (
    <FriendShell>
      <Link
        href="/plans"
        className="mb-5 inline-flex items-center gap-2 text-sm text-[#536747]"
      >
        <ArrowLeft className="h-4 w-4" /> All plans
      </Link>
      <div className="pullup-page-heading">
        <div>
          <p>{plan.kind === "SPORTS" ? "Sports meetup" : "Meetup details"}</p>
          <h1>{plan.title}</h1>
          <span>{plan.description || "Find the best time and place for your crew."}</span>
        </div>
        <span className={cx("friend-chip", plan.status === "CONFIRMED" && "friend-chip-green")}>
          {plan.status === "CONFIRMED" ? "CONFIRMED" : plan.status === "POLLING" ? "● Voting open" : "Cancelled"}
        </span>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="friend-chip">
          <Users className="mr-1 inline h-3.5 w-3.5" />
          {members.length} / {plan.maxAttendees} joined
        </span>
        <span className="friend-chip">
          <Clock3 className="mr-1 inline h-3.5 w-3.5" />
          {plan.durationMinutes} min meetup
        </span>
        {selected && (
          <span className="friend-chip friend-chip-green">
            {dateTime(selected.startsAt)}
          </span>
        )}
        {owner && plan.inviteToken && (
          <CopyLink
            url={`${typeof window === "undefined" ? "" : window.location.origin}/plans/${id}?invite=${plan.inviteToken}`}
          />
        )}
        {owner && (
          <button
            className="friend-btn friend-btn-secondary"
            onClick={() => {
              const url =
                window.location.origin +
                `/plans/${id}?invite=${plan.inviteToken}`;
              window.open(
                `https://wa.me/?text=${encodeURIComponent(`Join our plan: ${plan.title} ${url}`)}`,
                "_blank",
                "noopener,noreferrer",
              );
            }}
          >
            <Share2 className="h-4 w-4" /> WhatsApp
          </button>
        )}
      </div>
      {error && <div className="friend-error mb-5">{error}</div>}
      {notice && <div className="friend-notice mb-5">{notice}</div>}
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <div className="pullup-plan-tabs mb-5 flex gap-2 overflow-x-auto pb-1">
            {tabs.map(({ id: tabId, name, icon: Icon }) => (
              <button
                key={tabId}
                aria-pressed={tab === tabId}
                onClick={() => {
                  setTab(tabId);
                  setError("");
                  setNotice("");
                }}
                className={cx(
                  "friend-tab",
                  tab === tabId && "friend-tab-active",
                )}
              >
                <Icon className="h-4 w-4" />
                {name}
              </button>
            ))}
          </div>
          {tab === "time" && (
            <div className="friend-card p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Find your overlap
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Vote yes, maybe or no. Best times rise to the top.
                  </p>
                </div>
                {plan.status === "POLLING" && (
                  <button
                    className="friend-btn friend-btn-secondary"
                    onClick={applyWeekly}
                  >
                    <RefreshCw className="h-4 w-4" /> Use weekly schedule
                  </button>
                )}
              </div>
              {selected && (
                <div className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                    It&apos;s official!
                  </span>
                  <p className="mt-1 text-xl font-bold text-white">
                    {dateTime(selected.startsAt)}
                  </p>
                  <a
                    href={calendarLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300"
                  >
                    Add to Google Calendar <ExternalLink className="h-4 w-4" />
                  </a>
                  {plan.backupOptionId && (
                    <p className="mt-3 text-sm text-amber-200">
                      Backup:{" "}
                      {dateTime(
                        plan.options.find((v) => v.id === plan.backupOptionId)
                          ?.startsAt || selected.startsAt,
                      )}
                    </p>
                  )}
                </div>
              )}
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">
                    Best 5 meeting windows
                  </h3>
                  <span className="text-xs text-slate-500">
                    Ranked by availability + fairness
                  </span>
                </div>
                <div className="space-y-3">
                  {plan.options.slice(0, 5).map((o, i) => (
                    <div key={o.id} className="flex items-center gap-3">
                      <span className="w-5 text-xs font-bold text-[#536747]">
                        {i + 1}.
                      </span>
                      <span className="w-32 shrink-0 text-xs text-slate-300 sm:w-44">
                        {dateTime(o.startsAt)}
                      </span>
                      <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#536747]"
                          style={{
                            width: `${members.length ? (100 * (o.yes + o.maybe * 0.45)) / members.length : 0}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-emerald-300">
                        {o.yes}/{members.length}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 space-y-6">
                {[...groups.entries()].map(([date, options]) => (
                  <div key={date}>
                    <h3 className="mb-3 text-sm font-semibold tracking-wide text-[#536747]">
                      {date}
                    </h3>
                    <div className="space-y-2">
                      {options.map((o) => (
                        <div
                          key={o.id}
                          className={cx(
                            "rounded-xl border p-3 sm:p-4",
                            o.id === plan.selectedOptionId
                              ? "border-emerald-400/40 bg-emerald-400/[0.06]"
                              : "border-white/10 bg-white/[0.025]",
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white">
                              {new Intl.DateTimeFormat("en-IN", {
                                hour: "numeric",
                                minute: "2-digit",
                              }).format(new Date(o.startsAt))}
                            </p>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-emerald-300">
                                ✓ {o.yes}
                              </span>
                              <span className="text-amber-300">
                                ~ {o.maybe}
                              </span>
                              <span className="text-slate-500">
                                {o.notVoted} pending
                              </span>
                              {o.id === plan.options[0]?.id && (
                                <span className="friend-chip">Top match</span>
                              )}
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {(["YES", "MAYBE", "NO"] as const).map((choice) => (
                              <button
                                key={choice}
                                aria-pressed={votes[o.id] === choice}
                                data-choice={choice}
                                disabled={plan.status !== "POLLING"}
                                onClick={() =>
                                  setVotes((prev) => ({
                                    ...prev,
                                    [o.id]: choice,
                                  }))
                                }
                                className={cx(
                                  "v34-vote rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                                  votes[o.id] === choice
                                    ? choice === "YES"
                                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                                      : choice === "MAYBE"
                                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                                        : "border-rose-400 bg-rose-500/20 text-rose-200"
                                    : "border-[#24382B]/10 text-slate-400 hover:border-[#24382B]/40",
                                )}
                              >
                                {choice === "YES"
                                  ? "I'm locked in"
                                  : choice === "MAYBE"
                                    ? "Lowkey depends"
                                    : "I'm cooked"}
                              </button>
                            ))}
                          </div>
                          {owner &&
                            plan.status === "CONFIRMED" &&
                            o.id !== plan.selectedOptionId && (
                              <button
                                disabled={busy}
                                className="mt-2 text-xs font-semibold text-amber-300 hover:underline"
                                onClick={() =>
                                  action(`/api/friend/plans/${id}`, "PATCH", {
                                    action: "backupTime",
                                    optionId: o.id,
                                  })
                                }
                              >
                                {plan.backupOptionId === o.id
                                  ? "✓ Backup time selected"
                                  : "Set as backup time →"}
                              </button>
                            )}
                          {owner &&
                            plan.status === "POLLING" &&
                            o.yes >= plan.minAttendees && (
                              <button
                                disabled={busy}
                                className="mt-2 text-xs font-semibold text-[#536747] hover:underline"
                                onClick={() =>
                                  action(`/api/friend/plans/${id}`, "PATCH", {
                                    action: "confirm",
                                    optionId: o.id,
                                  })
                                }
                              >
                                Confirm this time ({o.yes} available) →
                              </button>
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {plan.status === "POLLING" && (
                <div className="sticky bottom-20 mt-6 flex justify-end border-t border-[#24382B]/10 bg-[#FBFAF5] pt-4 md:bottom-0">
                  <FriendButton
                    disabled={busy}
                    onClick={() =>
                      action(`/api/friend/plans/${id}/votes`, "PUT", {
                        votes: Object.entries(votes).map(
                          ([optionId, choice]) => ({ optionId, choice }),
                        ),
                      })
                    }
                  >
                    Save my votes <Check className="h-4 w-4" />
                  </FriendButton>
                </div>
              )}
            </div>
          )}
          {tab === "place" && (
            <VenuePanel
              plan={plan}
              owner={owner}
              midpoint={detail.midpoint}
              disabled={busy}
              action={action}
            />
          )}
          {tab === "money" && (
            <MoneyPanel
              plan={plan}
              userId={userId}
              ledger={ledger}
              busy={busy}
              action={action}
            />
          )}
          {tab === "checklist" && (
            <ChecklistPanel
              plan={plan}
              userId={userId}
              busy={busy}
              action={action}
            />
          )}
        </div>
        <aside className="space-y-4">
          <div className="friend-card p-5">
            <h3 className="font-bold text-white">Your crew</h3>
            <p className="mt-1 text-xs text-slate-400">
              {members.length} confirmed members ·{" "}
              {plan.members.filter((m) => m.status === "WAITLISTED").length}{" "}
              waitlisted
            </p>
            <div className="mt-5 space-y-3">
              {plan.members.map((m) => (
                <div key={m.userId} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8EBE1] text-sm font-bold text-[#24382B]">
                    {m.user.name.charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {m.user.name}
                      {m.userId === userId ? " (you)" : ""}
                    </p>
                    <p className="text-xs text-slate-400">
                      {m.userId === plan.ownerId
                        ? "Organizer"
                        : m.status === "WAITLISTED"
                          ? "Waitlisted"
                          : "Going"}
                    </p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
              ))}
            </div>
            {!owner && (
              <button
                className="mt-5 text-xs font-semibold text-rose-300 hover:underline"
                disabled={busy}
                onClick={() => {
                  if (confirm("Leave this plan?"))
                    action(`/api/friend/plans/${id}/join`, "DELETE");
                }}
              >
                Leave plan
              </button>
            )}
          </div>
          <div className="friend-card p-5">
            <h3 className="font-bold text-white">At a glance</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p className="flex gap-2">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#536747]" />
                {selected
                  ? dateTime(selected.startsAt)
                  : "Time not confirmed yet"}
              </p>
              <p className="flex gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#536747]" />
                {plan.placeName || "Location not decided"}
              </p>
              <p className="flex gap-2">
                <Wallet className="h-4 w-4 shrink-0 text-[#536747]" />
                {INR(ledger.totalSpentPaise)} spent so far
              </p>
            </div>
          </div>
          {owner && (
            <div className="friend-card p-5">
              <h3 className="font-bold text-white">Organizer controls</h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Only you can confirm the schedule, change the location and
                cancel this plan.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {plan.status === "CONFIRMED" && (
                  <button
                    className="friend-btn friend-btn-secondary"
                    disabled={busy}
                    onClick={() =>
                      action(`/api/friend/plans/${id}`, "PATCH", {
                        action: "reopen",
                      })
                    }
                  >
                    Reopen poll
                  </button>
                )}
                {plan.status !== "CANCELLED" && (
                  <button
                    className="friend-btn friend-btn-ghost text-rose-300"
                    disabled={busy}
                    onClick={() => {
                      if (confirm("Cancel this plan?"))
                        action(`/api/friend/plans/${id}`, "PATCH", {
                          action: "cancel",
                        });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </FriendShell>
  );
}
function VenuePanel({
  plan,
  owner,
  midpoint,
  disabled,
  action,
}: {
  plan: Plan;
  owner: boolean;
  midpoint?: { lat: number; lng: number; count: number } | null;
  disabled: boolean;
  action: (
    url: string,
    method: "PATCH" | "POST" | "PUT" | "DELETE",
    body?: object,
  ) => Promise<boolean>;
}) {
  const [search, setSearch] = useState(""),
    [results, setResults] = useState<
      { id: string; name: string; address: string; lat: number; lng: number }[]
    >([]),
    [working, setWorking] = useState(false),
    [searchError, setSearchError] = useState(""),
    [pick, setPick] = useState<{
      name: string;
      address: string;
      lat: number;
      lng: number;
      id?: string;
    } | null>(null),
    [backup, setBackup] = useState(plan.backupNote || ""),
    [weather, setWeather] = useState<{
      daily: {
        time: string[];
        precipitation_probability_max: number[];
        temperature_2m_max: number[];
      };
      source: string;
    } | null>(null);
  const place =
    pick ||
    (plan.latitude != null && plan.longitude != null
      ? {
          name: plan.placeName || "Location",
          address: plan.placeAddress || "",
          lat: plan.latitude,
          lng: plan.longitude,
        }
      : null);
  const currentLat = place?.lat,
    currentLng = place?.lng;
  useEffect(() => {
    if (currentLat != null && currentLng != null) {
      requestJSON<typeof weather>(
        `/api/friend/weather?lat=${currentLat}&lon=${currentLng}`,
      )
        .then(setWeather)
        .catch(() => setWeather(null));
    }
  }, [currentLat, currentLng]);
  async function lookUp(e: React.FormEvent) {
    e.preventDefault();
    setWorking(true);
    setSearchError("");
    try {
      const data = await requestJSON<{ places: typeof results }>(
        `/api/friend/places?q=${encodeURIComponent(search)}`,
      );
      setResults(data.places);
    } catch (e) {
      setSearchError(uiError(e));
    } finally {
      setWorking(false);
    }
  }
  const lat = place?.lat ?? midpoint?.lat ?? 17.385,
    lon = place?.lng ?? midpoint?.lng ?? 78.4867;
  const googleKey = getGoogleMapsClientKey();
  const [geoMessage, setGeoMessage] = useState("");
  const [manualLat, setManualLat] = useState(""),
    [manualLng, setManualLng] = useState("");
  const selectedMapPin = (latitude: number, longitude: number) =>
    setPick({
      name: "Selected meeting point",
      address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
      lat: latitude,
      lng: longitude,
    });
  const currentLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage("Location not supported on this device");
      return;
    }
    setGeoMessage("Requesting device location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        selectedMapPin(coords.latitude, coords.longitude);
        setGeoMessage("Location selected. Save it to set the venue.");
      },
      () =>
        setGeoMessage(
          "Location permission not available; you can search a place or enter coordinates.",
        ),
      { timeout: 8000, enableHighAccuracy: false },
    );
  };
  const shareArea = () => {
    if (!navigator.geolocation) {
      setGeoMessage("Location not available");
      return;
    }
    setGeoMessage("Requesting approximate location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        action(`/api/friend/plans/${plan.id}/area`, "POST", {
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setGeoMessage("Approximate area shared (rounded to about 1 km).");
      },
      () =>
        setGeoMessage("Location permission denied. Use the search instead."),
      { timeout: 8000, enableHighAccuracy: false },
    );
  };
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.025}%2C${lat - 0.017}%2C${lon + 0.025}%2C${lat + 0.017}&layer=mapnik&marker=${lat}%2C${lon}`;
  return (
    <div className="friend-card space-y-6 p-5 sm:p-7">
      <div>
        <h2 className="text-xl font-bold text-white">Drop the coordinates</h2>
        <p className="mt-1 text-sm text-slate-400">
          Search real places, save a precise map pin and share it with your
          crew.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="friend-btn friend-btn-secondary"
          onClick={currentLocation}
        >
          <MapPin className="h-4 w-4" /> Use my current location
        </button>
        <button
          type="button"
          className="friend-btn friend-btn-secondary"
          onClick={shareArea}
        >
          <Users className="h-4 w-4" /> Share approximate area for midpoint
        </button>
        {midpoint && (
          <button
            type="button"
            className="friend-btn friend-btn-secondary"
            onClick={() => selectedMapPin(midpoint.lat, midpoint.lng)}
          >
            Use group midpoint ({midpoint.count})
          </button>
        )}
        <button
          className="friend-btn friend-btn-ghost"
          onClick={() => action(`/api/friend/plans/${plan.id}/area`, "DELETE")}
        >
          Remove my area
        </button>
        {geoMessage && (
          <p className="w-full text-xs text-slate-400">{geoMessage}</p>
        )}
      </div>
      <form onSubmit={lookUp} className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          required
          minLength={3}
          className="friend-input flex-1"
          aria-label="Search venues"
          placeholder="Search turf, cafe or park in Hyderabad"
        />
        <FriendButton type="submit" disabled={working}>
          {working ? "Searching…" : "Search"}
        </FriendButton>
      </form>
      {searchError && <p className="friend-error">{searchError}</p>}
      {results.length > 0 && (
        <div className="max-h-52 space-y-1 overflow-auto rounded-xl border border-white/10 p-2">
          {results.map((v) => (
            <button
              key={v.id}
              onClick={() => {
                setPick({
                  name: v.name,
                  address: v.address,
                  lat: v.lat,
                  lng: v.lng,
                  id: v.id,
                });
                setResults([]);
              }}
              className="flex w-full gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-[#E8EBE1]"
            >
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#536747]" />
              <span><strong className="block">{v.name}</strong><small>{v.address}</small></span>
            </button>
          ))}
        </div>
      )}
      <div className="overflow-hidden rounded-[10px] border border-[#24382B]/10 bg-[#E8EBE1]">
        {googleKey ? (
          <APIProvider apiKey={googleKey}>
            <div className="h-72 w-full">
              <GoogleMap
                mapId={getConfiguredMapId() || "DEMO_MAP_ID"}
                center={{ lat, lng: lon }}
                zoom={12}
                gestureHandling="greedy"
                onClick={(e) => {
                  if (e.detail.latLng)
                    selectedMapPin(e.detail.latLng.lat, e.detail.latLng.lng);
                }}
              >
                <AdvancedMarker position={{ lat, lng: lon }}>
                  <Pin
                    background="#24382B"
                    glyphColor="#D3F153"
                    borderColor="#F5F4ED"
                  />
                </AdvancedMarker>
              </GoogleMap>
            </div>
          </APIProvider>
        ) : (
          <iframe
            title="OpenStreetMap venue preview"
            className="h-72 w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={mapUrl}
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <p className="text-xs text-slate-400">
            {googleKey ? "Google Maps" : "© OpenStreetMap contributors"}
          </p>
          <a
            className="text-xs font-semibold text-[#536747]"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lon}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in Google Maps ↗
          </a>
        </div>
      </div>
      {!googleKey && (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const a = Number(manualLat),
              b = Number(manualLng);
            if (
              Number.isFinite(a) &&
              Number.isFinite(b) &&
              Math.abs(a) <= 90 &&
              Math.abs(b) <= 180
            )
              selectedMapPin(a, b);
            else setGeoMessage("Invalid latitude or longitude");
          }}
        >
          <input
            className="friend-input flex-1"
            type="number"
            min="-90"
            max="90"
            step="any"
            required
            aria-label="Latitude" placeholder="Latitude"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
          />
          <input
            className="friend-input flex-1"
            type="number"
            min="-180"
            max="180"
            step="any"
            required
            aria-label="Longitude" placeholder="Longitude"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
          />
          <button className="friend-btn friend-btn-secondary" type="submit">
            Set pin
          </button>
        </form>
      )}
      {midpoint && (
        <p className="text-xs leading-5 text-slate-400">
          Midpoint uses only members who opted in; personal coordinates are
          rounded before saving, and only the aggregate is shared. A
          straight-line midpoint does not account for travel times and may
          reveal approximate locations in a small group. Share only an area you
          are comfortable revealing.
        </p>
      )}
      {place && (
        <div className="rounded-xl bg-white/[0.04] p-4">
          <p className="text-sm font-bold text-white">{place.name}</p>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            {place.address}
          </p>
          {pick && owner && (
            <div className="mt-4">
              <FriendButton
                disabled={disabled}
                onClick={() =>
                  action(`/api/friend/plans/${plan.id}`, "PATCH", {
                    action: "place",
                    placeName: pick.name,
                    placeAddress: pick.address,
                    placeId: pick.id,
                    latitude: pick.lat,
                    longitude: pick.lng,
                  })
                }
              >
                Save this location <Check className="h-4 w-4" />
              </FriendButton>
            </div>
          )}
        </div>
      )}
      {weather?.daily?.time && (
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-white">
            <CloudRain className="h-5 w-5 text-sky-300" /> Nearby forecast
          </h3>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {weather.daily.time.slice(0, 6).map((d, i) => (
              <div
                key={d}
                className="rounded-xl border border-white/10 p-3 text-center"
              >
                <p className="text-xs text-slate-400">
                  {new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                  })}
                </p>
                <p className="mt-2 text-sm font-bold text-white">
                  {weather.daily.temperature_2m_max[i]}°C
                </p>
                <p className="mt-1 text-xs text-sky-300">
                  ☔ {weather.daily.precipitation_probability_max[i]}%
                </p>
              </div>
            ))}
          </div>
          {weather.daily.precipitation_probability_max.some((v) => v >= 65) && (
            <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-sm text-amber-200">
              ⚠️ High rain probability on at least one forecast day. Consider
              setting a backup time and indoor venue.
            </div>
          )}
          <p className="mt-2 text-xs text-slate-500">
            Forecast provided by Open-Meteo, not a guarantee. Venue bookings and
            opening hours must be confirmed separately.
          </p>
        </div>
      )}
      {owner ? (
        <div>
          <label className="friend-label" htmlFor="plan-backup-note">Rain plan / backup location</label>
          <textarea
            className="friend-input min-h-24"
            id="plan-backup-note" value={backup}
            onChange={(e) => setBackup(e.target.value)}
            maxLength={300}
            placeholder="If it rains, we'll meet at the indoor court instead."
          />
          <button
            className="friend-btn friend-btn-secondary mt-3"
            disabled={disabled}
            onClick={() =>
              action(`/api/friend/plans/${plan.id}`, "PATCH", {
                action: "backup",
                backupNote: backup,
              })
            }
          >
            Save backup plan
          </button>
        </div>
      ) : (
        <p className="text-sm text-slate-300">
          Backup: {plan.backupNote || "No backup location yet."}
        </p>
      )}
    </div>
  );
}
function MoneyPanel({
  plan,
  userId,
  ledger,
  busy,
  action,
}: {
  plan: Plan;
  userId: string;
  ledger: Ledger;
  busy: boolean;
  action: (
    url: string,
    method: "PATCH" | "POST" | "PUT" | "DELETE",
    body?: object,
  ) => Promise<boolean>;
}) {
  const members = plan.members.filter((m) => m.status === "JOINED");
  const [title, setTitle] = useState(""),
    [amount, setAmount] = useState(""),
    [payer, setPayer] = useState(userId),
    [split, setSplit] = useState<"EQUAL" | "CUSTOM">("EQUAL"),
    [included, setIncluded] = useState<string[]>(members.map((m) => m.userId)),
    [custom, setCustom] = useState<Record<string, string>>({}),
    [upi, setUpi] = useState(""),
    [upiLoaded, setUpiLoaded] = useState(false),
    [reference, setReference] = useState("");
  useEffect(() => {
    requestJSON<{ upiId: string }>("/api/friend/me/upi")
      .then((r) => {
        setUpi(r.upiId);
        setUpiLoaded(true);
      })
      .catch(() => {});
  }, []);
  const total = money(amount);
  const customTotal = included.reduce(
    (sum, id) =>
      sum +
      (Number.isFinite(money(custom[id] || "0"))
        ? money(custom[id] || "0")
        : 0),
    0,
  );
  const name = (id: string) => displayName(members, id);
  const splitPreview = split === "EQUAL" && Number.isSafeInteger(total) && total > 0 && included.length ? equalSplit(total, included) : [];
  const spending = members.map(member => ({id:member.userId, name:member.user.name, amount:ledger.memberTotals[member.userId]?.spentPaise || 0})).filter(member => member.amount > 0).sort((a,b) => b.amount - a.amount);
  async function saveExpense(e: React.FormEvent) {
    e.preventDefault();
    const saved = await action(
      `/api/friend/plans/${plan.id}/expenses`,
      "POST",
      {
        title,
        amountPaise: total,
        payerId: payer,
        split,
        memberIds: included,
        ...(split === "CUSTOM"
          ? {
              shares: included.map((userId) => ({
                userId,
                amountPaise: money(custom[userId] || "0"),
              })),
            }
          : {}),
      },
    );
    if (saved) {
      setTitle("");
      setAmount("");
    }
  }
  return (
    <div className="pullup-money-panel space-y-5">
      <div>
        <h2 className="text-xl font-bold text-white">Financial damage.</h2>
        <p className="mt-1 text-sm text-slate-400">
          Shared costs, clear balances and no mystery math.
        </p>
      </div>
      <div className="v32-ledger-hero">
        <div className="v32-ledger-total"><Wallet size={27} aria-hidden="true"/><span>Total group spending</span><strong>{INR(ledger.totalSpentPaise)}</strong><small>{plan.expenses.length} {plan.expenses.length === 1 ? "expense" : "expenses"} tracked</small></div>
        <div className="v32-ledger-balance"><span>Your balance</span><strong>{INR(Math.abs(ledger.balances[userId] || 0))}</strong><p>{(ledger.balances[userId] || 0) > 0 ? "You receive" : (ledger.balances[userId] || 0) < 0 ? "You owe" : "All settled"}</p><small>Only confirmed transfers count.</small></div>
      </div>
      {spending.length > 0 && <section className="friend-card p-5 sm:p-7 v32-spending"><h2 className="text-lg font-bold text-white">Who paid for what?</h2><p className="mt-1 text-sm text-slate-400">Spending before shares and settlements.</p><div className="v32-spending-bars">{spending.map(member => <div key={member.id}><div><span>{member.name}</span><strong>{INR(member.amount)}</strong></div><div className="v32-roster-track"><span style={{width:Math.min(100,member.amount / Math.max(1, ledger.totalSpentPaise)*100)+"%"}}/></div></div>)}</div></section>}
      <section className="friend-card p-5 sm:p-7">
        <h2 className="text-lg font-bold text-white">Member balances</h2>
        <p className="mt-1 text-xs text-slate-400">
          Spent on expenses, assigned share, confirmed payments sent and
          received.
        </p>
        <div className="mt-4 space-y-3">
          {members.map((member) => {
            const totals = ledger.memberTotals[member.userId];
            const balance = ledger.balances[member.userId] ?? 0;
            return (
              <div
                key={member.userId}
                className="rounded-xl border border-white/10 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-white">
                    {member.user.name}
                    {member.userId === userId ? " (you)" : ""}
                  </span>
                  <span
                    className={cx(
                      "text-sm font-bold",
                      balance > 0
                        ? "text-emerald-300"
                        : balance < 0
                          ? "text-rose-300"
                          : "text-slate-400",
                    )}
                  >
                    {balance === 0
                      ? "Settled"
                      : `${balance > 0 ? "Receives" : "Owes"} ${INR(Math.abs(balance))}`}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  {[
                    ["Spent", totals.spentPaise],
                    ["Share", totals.sharePaise],
                    ["Sent", totals.sentPaise],
                    ["Received", totals.receivedPaise],
                  ].map(([label, amount]) => (
                    <div key={String(label)}>
                      <dt className="text-slate-400">{label}</dt>
                      <dd className="mt-1 font-medium text-slate-100">
                        {INR(Number(amount))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>
      </section>
      {plan.budgetPaise != null && (
        <div className="friend-card p-5">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Plan budget</span>
            <strong className="text-white">
              {INR(ledger.totalSpentPaise)} / {INR(plan.budgetPaise)}
            </strong>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className={cx(
                "h-full rounded-full",
                ledger.totalSpentPaise > plan.budgetPaise
                  ? "bg-rose-400"
                  : "bg-[#D3F153]",
              )}
              style={{
                width: `${Math.min(100, plan.budgetPaise > 0 ? (ledger.totalSpentPaise / plan.budgetPaise) * 100 : 100)}%`,
              }}
            />
          </div>
          {ledger.totalSpentPaise > plan.budgetPaise && (
            <p className="mt-2 text-xs text-rose-300">
              This plan has exceeded its budget.
            </p>
          )}
        </div>
      )}
      <div className="friend-card p-5 sm:p-7">
        <h2 className="text-xl font-bold text-white">Add an expense</h2>
        <p className="mt-1 text-sm text-slate-400">
          All balances update automatically. Only settled payments reduce the
          debt.
        </p>
        <form onSubmit={saveExpense} className="mt-6 space-y-4">
          <div>
            <label className="friend-label" htmlFor="expense-title">What was the expense?</label>
            <input id="expense-title"
              className="friend-input"
              required
              minLength={2}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Turf booking, snacks, fuel..."
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="friend-label" htmlFor="expense-amount">Amount (₹)</label>
              <input id="expense-amount"
                className="friend-input"
                type="number"
                required
                step="0.01"
                min="0.01"
                max="1000000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1200"
              />
            </div>
            <div>
              <label className="friend-label" htmlFor="expense-payer">Who paid?</label>
              <select id="expense-payer"
                className="friend-input"
                value={payer}
                onChange={(e) => setPayer(e.target.value)}
              >
                {members
                  .filter((m) => m.userId === userId || plan.ownerId === userId)
                  .map((m) => (
                    <option value={m.userId} key={m.userId}>
                      {m.user.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div>
            <label className="friend-label">Split method</label>
            <div className="flex gap-2">
              {(["EQUAL", "CUSTOM"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSplit(v)}
                  aria-pressed={split === v}
                  className={cx(
                    "friend-tab",
                    split === v && "friend-tab-active",
                  )}
                >
                  {v === "EQUAL" ? "Equal split" : "Custom amounts"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="friend-label">Who is sharing this expense?</label>
            <div className="grid gap-2 sm:grid-cols-2">
              {members.map((m) => (
                <label
                  key={m.userId}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-300"
                >
                  <input
                    className="accent-[#24382B]"
                    type="checkbox"
                    checked={included.includes(m.userId)}
                    onChange={(e) =>
                      setIncluded((ids) =>
                        e.target.checked
                          ? [...ids, m.userId]
                          : ids.filter((v) => v !== m.userId),
                      )
                    }
                  />
                  <span>{m.user.name}</span>
                  {split === "CUSTOM" && included.includes(m.userId) && (
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="₹"
                      aria-label={`Share for ${m.user.name}`}
                      value={custom[m.userId] || ""}
                      onChange={(e) =>
                        setCustom((c) => ({ ...c, [m.userId]: e.target.value }))
                      }
                      className="ml-auto w-24 rounded-md border border-white/10 bg-white/10 px-2 py-1 text-right text-white"
                    />
                  )}
                </label>
              ))}
            </div>
          </div>
          {total > 0 && included.length > 0 && <div className="v32-split-receipt"><div className="v32-receipt-heading"><strong>Split preview</strong><span>{INR(total)}</span></div>{(split === "EQUAL" ? splitPreview : included.map(userId => ({userId, amountPaise: money(custom[userId] || "0")}))).map(share => <div className="v32-receipt-row" key={share.userId}><span>{name(share.userId)}</span><strong>{INR(Number.isFinite(share.amountPaise) ? share.amountPaise : 0)}</strong></div>)}{split === "CUSTOM" && <p role="status">{customTotal === total ? "Shares match the expense." : `Assigned ${INR(customTotal)} of ${INR(total)} · ${INR(Math.abs(total-customTotal))} ${customTotal > total ? "over" : "remaining"}`}</p>}</div>}
          <div className="flex flex-wrap items-center justify-end gap-3">
            <FriendButton
              type="submit"
              disabled={
                busy ||
                included.length === 0 ||
                !(total > 0) ||
                (split === "CUSTOM" && (customTotal !== total || included.some(id => !Number.isSafeInteger(money(custom[id] || "0")) || money(custom[id] || "0") < 0)))
              }
            >
              <Plus className="h-4 w-4" /> Add expense
            </FriendButton>
          </div>
        </form>
      </div>
      <div className="friend-card p-5 sm:p-7">
        <h2 className="text-xl font-bold text-white">Settle up</h2>
        <p className="mt-1 text-sm text-slate-400">
          Suggested transfers minimize the number of payments. You confirm what
          you actually send.
        </p>
        {ledger.transfers.length === 0 ? (
          <div className="mt-5 rounded-xl bg-emerald-400/10 p-4 text-sm text-emerald-300">
            Debt-free era unlocked. No payments are currently owed.
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {ledger.transfers.map((t, i) => {
              const receiver = members.find((m) => m.userId === t.toId);
              const pending = plan.settlements.some(
                (s) =>
                  s.status === "PENDING" &&
                  s.fromId === t.fromId &&
                  s.toId === t.toId,
              );
              const payUrl = receiver?.user.upiId
                ? `upi://pay?pa=${encodeURIComponent(receiver.user.upiId)}&pn=${encodeURIComponent(receiver.user.name)}&am=${(t.amountPaise / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent(plan.title)}`
                : null;
              return (
                <div key={i} className="rounded-xl border border-white/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-white">
                        <span className="font-semibold">{name(t.fromId)}</span>
                        <span className="mx-2 text-slate-500">pays →</span>
                        <span className="font-semibold">{name(t.toId)}</span>
                      </p>
                      <p className="mt-1 text-xl font-bold text-[#536747]">
                        {INR(t.amountPaise)}
                      </p>
                    </div>
                    {t.fromId === userId ? (
                      <div className="flex flex-wrap gap-2">
                        {payUrl && (
                          <a
                            href={payUrl}
                            className="friend-btn friend-btn-secondary"
                          >
                            Open UPI ↗
                          </a>
                        )}
                        <button
                          className="friend-btn friend-btn-primary"
                          disabled={busy || pending}
                          onClick={() =>
                            action(
                              `/api/friend/plans/${plan.id}/settlements`,
                              "POST",
                              {
                                toId: t.toId,
                                amountPaise: t.amountPaise,
                                reference,
                              },
                            )
                          }
                        >
                          {pending ? "Awaiting confirmation" : "Mark sent"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                  {t.fromId === userId && (
                    <input
                      className="friend-input mt-3"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      maxLength={100}
                      aria-label="Optional UPI reference or transaction ID" placeholder="Optional UPI reference / transaction ID"
                    />
                  )}
                  {!payUrl && t.fromId === userId && (
                    <p className="mt-2 text-xs text-amber-200">
                      Recipient has not provided a UPI ID. Pay outside the app
                      and record the transfer here.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-white">
            Payment confirmations
          </h3>
          {plan.settlements.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No transfers recorded yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {plan.settlements.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3 text-sm"
                >
                  <div>
                    <p className="text-slate-200">
                      {name(s.fromId)} → {name(s.toId)} ·{" "}
                      <b>{INR(s.amountPaise)}</b>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {s.status} {s.reference ? `· Ref: ${s.reference}` : ""}
                    </p>
                  </div>
                  {s.toId === userId && s.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        disabled={busy}
                        className="rounded-lg bg-emerald-500/20 px-3 py-2 text-xs text-emerald-200"
                        onClick={() =>
                          action(
                            `/api/friend/plans/${plan.id}/settlements/${s.id}`,
                            "PATCH",
                            { status: "CONFIRMED" },
                          )
                        }
                      >
                        Received ✓
                      </button>
                      <button
                        disabled={busy}
                        className="rounded-lg bg-rose-500/20 px-3 py-2 text-xs text-rose-200"
                        onClick={() =>
                          action(
                            `/api/friend/plans/${plan.id}/settlements/${s.id}`,
                            "PATCH",
                            { status: "REJECTED" },
                          )
                        }
                      >
                        Not received
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mt-5 border-t border-white/10 pt-5">
          <label className="friend-label" htmlFor="plan-upi">
            My UPI ID (visible to joined plan members)
          </label>
          <div className="flex gap-2">
            <input
              className="friend-input flex-1"
              id="plan-upi" placeholder="name@bank"
              value={upi}
              onChange={(e) => setUpi(e.target.value)}
            />
            <button
              className="friend-btn friend-btn-secondary"
              disabled={!upiLoaded || busy}
              onClick={() =>
                action("/api/friend/me/upi", "PATCH", { upiId: upi })
              }
            >
              Save UPI
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            The app doesn&apos;t move money or verify bank transfers. The
            recipient confirms receipt.
          </p>
        </div>
      </div>
      <div className="friend-card p-5 sm:p-7">
        <h2 className="text-lg font-bold text-white">Expense history</h2>
        {plan.expenses.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No expenses added yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-white/10">
            {plan.expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-semibold text-white">{expense.title}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Paid by {name(expense.payerId)} · {expense.shares.length}{" "}
                    sharing · {dateTime(expense.createdAt)}
                  </p>
                </div>
                <strong className="whitespace-nowrap text-[#536747]">
                  {INR(expense.amountPaise)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function ChecklistPanel({
  plan,
  userId,
  busy,
  action,
}: {
  plan: Plan;
  userId: string;
  busy: boolean;
  action: (
    url: string,
    method: "PATCH" | "POST" | "PUT" | "DELETE",
    body?: object,
  ) => Promise<boolean>;
}) {
  const [label, setLabel] = useState("");
  return (
    <div className="friend-card p-5 sm:p-7">
      <h2 className="text-xl font-bold text-white">
        Don&apos;t fumble the essentials.
      </h2>
      <p className="mt-1 text-sm text-slate-400">
        Assign who brings the ball, snacks, speakers or anything else.
      </p>
      <form
        className="mt-5 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await action(`/api/friend/plans/${plan.id}/items`, "POST", {
              label,
            })
          )
            setLabel("");
        }}
      >
        <input
          className="friend-input flex-1"
          required
          minLength={2}
          maxLength={140}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          aria-label="New checklist item" placeholder="e.g. Bring badminton rackets"
        />
        <FriendButton type="submit" disabled={busy}>
          <Plus className="h-4 w-4" /> Add
        </FriendButton>
      </form>
      <div className="mt-6 space-y-2">
        {plan.items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">
            Everything packed? Add the first checklist item.
          </p>
        ) : (
          plan.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 p-3"
            >
              <button
                aria-label={`Complete ${item.label}`}
                aria-pressed={item.done}
                disabled={busy}
                onClick={() =>
                  action(
                    `/api/friend/plans/${plan.id}/items/${item.id}`,
                    "PATCH",
                    { action: "toggle" },
                  )
                }
                className={cx(
                  "flex h-6 w-6 items-center justify-center rounded-md border",
                  item.done
                    ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                    : "border-slate-500 text-transparent",
                )}
              >
                <Check className="h-4 w-4" />
              </button>
              <p
                className={cx(
                  "min-w-0 flex-1 text-sm",
                  item.done ? "text-slate-500 line-through" : "text-white",
                )}
              >
                {item.label}
              </p>
              <button
                disabled={
                  busy || (!!item.claimedById && item.claimedById !== userId)
                }
                className="text-xs font-semibold text-[#536747] disabled:cursor-default disabled:text-slate-400"
                onClick={() =>
                  action(
                    `/api/friend/plans/${plan.id}/items/${item.id}`,
                    "PATCH",
                    { action: "claim" },
                  )
                }
              >
                {item.claimedById === userId
                  ? "You bring it ✓"
                  : item.claimedById
                    ? `${displayName(plan.members, item.claimedById)} brings it`
                    : "I’ll bring it"}
              </button>
              {(item.creatorId === userId || plan.ownerId === userId) && (
                <button
                  aria-label={`Delete ${item.label}`}
                  className="text-slate-500 hover:text-rose-300"
                  disabled={busy}
                  onClick={() =>
                    action(
                      `/api/friend/plans/${plan.id}/items/${item.id}`,
                      "DELETE",
                    )
                  }
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

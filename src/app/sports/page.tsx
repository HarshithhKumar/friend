"use client";
import { PullupSkeleton } from "@/components/pullup-skeleton";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Plus,
  Trophy,
  Search,
  Users,
} from "lucide-react";
import {
  FriendShell,
  FriendLink,
  dateTime,
  requestJSON,
  RequestError,
} from "@/components/friend-ui";

type Plan = {
  id: string;
  title: string;
  kind: string;
  status: string;
  startWindow: string;
  memberCount: number;
  owner: { name: string };
  minAttendees: number;
  maxAttendees: number;
  selectedOptionId?: string | null;
  options: {id:string; startsAt:string}[];
  members: {status:string}[];
  placeName?: string | null;
  placeAddress?: string | null;
};

export default function Sports() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const shown = plans.filter(plan => (filter === "All" || (filter === "Open polls" ? plan.status === "POLLING" : filter === "Confirmed" ? plan.status === "CONFIRMED" : plan.status !== "POLLING" && plan.status !== "CONFIRMED")) && [plan.title, plan.placeName || "", plan.owner.name].some(v => v.toLowerCase().includes(query.trim().toLowerCase())));

  useEffect(() => {
    requestJSON<{ plans: Plan[] }>("/api/friend/plans")
      .then((response) =>
        setPlans(response.plans.filter((plan) => plan.kind === "SPORTS")),
      )
      .catch((cause: unknown) => {
        if (cause instanceof RequestError && cause.status === 401) {
          setUnauthenticated(true);
          return;
        }
        setError(
          cause instanceof Error ? cause.message : "Unable to load sports plans",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <FriendShell>
      <div className="pullup-page-heading">
        <div>
          <p>Game day</p>
          <h1>Get a game going.</h1>
          <span>Fill the roster, hit the minimum, and actually play.</span>
        </div>
        {!unauthenticated && (
          <FriendLink href="/plans/new?kind=SPORTS"><Plus aria-hidden="true" className="h-4 w-4" /> Host a game</FriendLink>
        )}
      </div>
      {unauthenticated ? (
        <section className="friend-card mx-auto max-w-xl p-7 text-center sm:p-10">
          <Trophy aria-hidden="true" className="mx-auto h-9 w-9" />
          <h2 className="mt-4 text-xl font-bold text-white">
            Sign in to see your sports plans
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Host a game or catch up on your upcoming sessions.
          </p>
          <Link
            href="/login?next=%2Fsports"
            className="friend-btn friend-btn-primary mt-5"
          >
            Sign in
          </Link>
        </section>
      ) : (
        <>
          {error && <p role="alert" className="friend-error mb-5">{error}</p>}
          {loading ? (
            <PullupSkeleton label="Loading sports plans…" variant="cards" />
          ) : plans.length ? (
            <div className="space-y-5">
              <div className="v32-sport-summary"><div><span>Sports plans</span><strong>{plans.length}</strong></div><div><span>Open polls</span><strong>{plans.filter(p => p.status === "POLLING").length}</strong></div><div><span>Confirmed</span><strong>{plans.filter(p => p.status === "CONFIRMED").length}</strong></div></div>
              <div className="v31-plan-toolbar"><div className="v31-plan-filters" aria-label="Filter sports plans">{["All", "Open polls", "Confirmed", "Other"].map(label => <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}</div><label className="v31-plan-search"><Search size={17}/><input aria-label="Find a sports plan" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a game…"/></label></div>
              <div className="v32-sport-grid">
              {shown.map((plan) => (
                <Link
                  key={plan.id}
                  href={`/plans/${plan.id}`}
                  className="v32-sport-card group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8EBE1] text-[#24382B]">
                      <Trophy aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span className={`friend-chip ${plan.status === "CONFIRMED" ? "friend-chip-green" : ""}`}>
                      {plan.status === "CONFIRMED" ? "Confirmed" : plan.status === "POLLING" ? "Poll open" : plan.status.toLowerCase()}
                    </span>
                  </div>
                  <h2 className="mt-4 break-words text-lg font-bold text-white">
                    {plan.title}
                  </h2>
                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                    <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0" />
                    {dateTime(plan.options.find(o => o.id === plan.selectedOptionId)?.startsAt ?? plan.startWindow)}
                  </p>
                  {(plan.placeName || plan.placeAddress) && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                      <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {plan.placeName || plan.placeAddress}
                      </span>
                    </p>
                  )}
                  <div className="v32-roster"><div><strong>{plan.memberCount}/{plan.maxAttendees} joined</strong><span>{Math.max(0,plan.maxAttendees-plan.memberCount)} open</span></div><div className="v32-roster-track"><span style={{width: Math.min(100,plan.memberCount/Math.max(1,plan.maxAttendees)*100)+"%"}}/></div><p>Minimum {plan.minAttendees} · {plan.members.filter(m => m.status === "WAITLISTED").length} waitlisted</p></div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#24382B]/10 pt-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        title={plan.owner.name}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8EBE1] text-xs font-bold text-[#24382B]"
                      >
                        {plan.owner.name.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="truncate text-xs text-slate-400">
                        {plan.owner.name}
                      </span>
                    </div>
                    <span className="ml-2 flex shrink-0 items-center gap-1 text-xs font-semibold text-[#24382B]">
                      <Users aria-hidden="true" className="h-4 w-4" />
                      {plan.memberCount}
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              ))}
              </div>
              {!shown.length && <p className="v31-filter-empty">No matching sports plans.</p>}
            </div>
          ) : (
            <section className="friend-card p-8 text-center">
              <Trophy aria-hidden="true" className="mx-auto h-9 w-9" />
              <h2 className="mt-4 text-xl font-bold text-white">
                No sports plans yet
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Bring your group together for the next game.
              </p>
              <div className="mt-5">
                <FriendLink href="/plans/new?kind=SPORTS">
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  Plan a game
                </FriendLink>
              </div>
            </section>
          )}
        </>
      )}
    </FriendShell>
  );
}

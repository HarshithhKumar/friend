"use client";
import { PullupSkeleton } from "@/components/pullup-skeleton";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Plus,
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
  createdAt: string;
  selectedOptionId?: string | null;
  memberCount: number;
  minAttendees: number;
  owner: { name: string };
  options: { id: string; startsAt: string; votes: { choice: string }[] }[];
};

function PlanCard({ plan }: { plan: Plan }) {
  const selected = plan.options.find(
    (option) => option.id === plan.selectedOptionId,
  );
  const slot = selected?.startsAt ?? plan.startWindow;
  const isPoll = plan.status === "POLLING";
  const date = new Date(slot);
  return (
    <Link href={`/plans/${plan.id}`} className="v3-plan-ticket group" data-status={plan.status}>
      <div className="v3-plan-ticket-date">
        <span>{new Intl.DateTimeFormat("en-IN", { month: "short" }).format(date)}</span>
        <strong>{date.getDate()}</strong>
        <small>{new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date)}</small>
      </div>
      <div className="v3-plan-ticket-info">
        <div className="v3-plan-ticket-meta"><span>{plan.kind.toLowerCase()}</span><span className="v3-plan-status">{isPoll ? "Poll open" : plan.status === "CONFIRMED" ? "Confirmed" : plan.status.toLowerCase()}</span></div>
        <h3>{plan.title}</h3>
        <p>{isPoll ? "Window starts · " : ""}{dateTime(slot)}</p>
        <div className="v3-plan-ticket-people"><Users aria-hidden="true" size={15} /> {plan.memberCount} {plan.memberCount === 1 ? "person" : "people"} · {isPoll ? "Vote on times" : "View plan"}</div>
      </div>
      <ArrowRight aria-hidden="true" className="v3-ticket-arrow" />
    </Link>
  );
}

export default function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    requestJSON<{ plans: Plan[] }>("/api/friend/plans")
      .then((value) => {
        setPlans(value.plans);
        setNow(Date.now());
      })
      .catch((cause: unknown) => {
        if (cause instanceof RequestError && cause.status === 401) {
          setUnauthenticated(true);
          return;
        }
        setError(cause instanceof Error ? cause.message : "Unable to load plans");
      })
      .finally(() => setLoading(false));
  }, []);

  const sortedPlans = useMemo(
    () =>
      [...plans].sort((a, b) => {
        const aDate =
          a.options.find((option) => option.id === a.selectedOptionId)
            ?.startsAt ?? a.startWindow;
        const bDate =
          b.options.find((option) => option.id === b.selectedOptionId)
            ?.startsAt ?? b.startWindow;
        return new Date(aDate).getTime() - new Date(bDate).getTime();
      }),
    [plans],
  );
  const polls = sortedPlans.filter((plan) => plan.status === "POLLING");
  const upcoming = sortedPlans.filter(
    (plan) =>
      plan.status === "CONFIRMED" &&
      now !== null &&
      new Date(
        plan.options.find((option) => option.id === plan.selectedOptionId)
          ?.startsAt ?? plan.startWindow,
      ).getTime() >= now,
  );
  const visiblePlanIds = new Set([
    ...upcoming.map((plan) => plan.id),
    ...polls.map((plan) => plan.id),
  ]);
  const otherPlans = sortedPlans.filter((plan) => !visiblePlanIds.has(plan.id));

  const sections = [
    { label: "Coming up", description: "Confirmed events on your calendar.", plans: upcoming, empty: "No confirmed events coming up." },
    { label: "Open polls", description: "The squad is buffering… Add your vote to keep things moving.", plans: polls, empty: "No open polls. Start one when you’re ready to get together." },
    { label: "Other plans", description: "Past meetups and plans that are no longer active.", plans: otherPlans, empty: "No past or inactive plans." },
  ];
  const visibleSections = sections.filter(section => filter === "All" || section.label === filter).filter(section => filter !== "All" || section.label !== "Other plans" || section.plans.length).map(section => ({...section, plans: section.plans.filter(plan => [plan.title, plan.kind, plan.owner.name].some(value => value.toLowerCase().includes(query.trim().toLowerCase())))}));
  return (
    <FriendShell>
      <div className="v3-dashboard-intro">
        <div>
          <p className="v3-kicker"><span className="v3-live-dot" /> Your social calendar</p>
          <h1>What’s the <em>move?</em></h1>
          <p>Make room for the things that matter.</p>
        </div>
        {!unauthenticated && (
          <FriendLink href="/plans/new"><Plus aria-hidden="true" className="h-4 w-4" /> Cook up a plan</FriendLink>
        )}
      </div>

      {unauthenticated ? (
        <section className="friend-card mx-auto max-w-xl p-7 text-center sm:p-10">
          <CalendarDays
            aria-hidden="true"
            className="mx-auto h-9 w-9 text-[#24382B]"
          />
          <h2 className="mt-4 text-xl font-bold text-white">
            Sign in to see your plans
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Your events and polls will be here once you sign in.
          </p>
          <Link
            href="/login?next=%2Fplans"
            className="friend-btn friend-btn-primary mt-5"
          >
            Sign in
          </Link>
        </section>
      ) : (
        <>
          {error && <p role="alert" className="friend-error mb-5">{error}</p>}
          {!loading && !error && (
            <div className="v3-dashboard-summary">
              <div><CalendarDays aria-hidden="true" /><strong>{plans.length}</strong><span>All plans</span></div>
              <div><Clock3 aria-hidden="true" /><strong>{polls.length}</strong><span>Open polls</span></div>
              <div><Users aria-hidden="true" /><strong>{upcoming.length}</strong><span>Coming up</span></div>
              <Link href="/availability" className="v3-summary-action"><span>Make time for your people.</span><b>Update availability <ArrowRight aria-hidden="true" size={18}/></b></Link>
            </div>
          )}
          {loading ? (
            <PullupSkeleton label="Loading your plans…" variant="plans" />
          ) : error ? null : plans.length === 0 ? (
            <section className="friend-card mx-auto mt-8 max-w-xl p-8 text-center sm:p-10">
              <CalendarDays aria-hidden="true" className="mx-auto h-9 w-9" />
              <h2 className="mt-4 text-xl font-bold text-white">
                Your social life is in airplane mode.
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Start a plan and get the crew out of the chat.
              </p>
              <Link
                href="/plans/new"
                className="friend-btn friend-btn-primary mt-5"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Cook up a plan
              </Link>
            </section>
          ) : (
            <div className="v3-dashboard-sections">
              <div className="v31-plan-toolbar">
                <div className="v31-plan-filters" aria-label="Filter plans">
                  {["All", "Coming up", "Open polls", "Other plans"].map(label => <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}
                </div>
                <label className="v31-plan-search"><Search size={17} aria-hidden="true"/><input type="search" placeholder="Find a plan…" aria-label="Find a plan" value={query} onChange={event => setQuery(event.target.value)}/></label>
              </div>
              {visibleSections.map(section => <section key={section.label}>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div><h2 className="text-xl font-bold text-white">{section.label === "Open polls" ? "Polls to answer" : section.label}</h2><p className="mt-1 text-sm text-slate-400">{section.description}</p></div>
                  <span className="text-sm font-semibold text-slate-400">{section.plans.length}</span>
                </div>
                {section.plans.length ? <div className="v3-plan-grid">{section.plans.map(plan => <PlanCard key={plan.id} plan={plan}/>)}</div> : <p className="v31-filter-empty">{query.trim() ? "No matching plans." : section.empty}</p>}
              </section>)}
            </div>
          )}
        </>
      )}
    </FriendShell>
  );
}

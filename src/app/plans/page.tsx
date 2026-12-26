"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Plus,
  Users,
} from "lucide-react";
import {
  FriendShell,
  FriendLink,
  FriendStat,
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
  return (
    <Link
      href={`/plans/${plan.id}`}
      className="friend-card pullup-plan-card group block p-4 transition-colors hover:border-[#24382B]/35 sm:p-5"
    >
      {plan.status === "CONFIRMED" && (
        <Image
          className="pullup-plan-photo"
          src="/pullup-ui-v2/lifestyle-football.png"
          alt=""
          width={446}
          height={210}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="friend-chip">{plan.kind.toLowerCase()}</span>
        <span
          className={`friend-chip ${plan.status === "CONFIRMED" ? "friend-chip-green" : ""}`}
        >
          {isPoll
            ? "Poll open"
            : plan.status === "CONFIRMED"
              ? "WE ARE SO BACK."
              : plan.status.toLowerCase()}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-bold text-white">{plan.title}</h3>
      <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
        <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0" />
        {dateTime(slot)}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#24382B]/10 pt-3">
        <span className="flex items-center gap-2 text-sm text-slate-400">
          <Users aria-hidden="true" className="h-4 w-4" />
          {plan.memberCount} {plan.memberCount === 1 ? "person" : "people"}
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#24382B]">
          {isPoll ? "Vote on times" : "View event"}
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  );
}

export default function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unauthenticated, setUnauthenticated] = useState(false);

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

  return (
    <FriendShell>
      <div className="pullup-dashboard-heading">
        <div>
          <p>01 / THE OFFLINE CLUB</p>
          <h1>What’s the move?</h1>
          <span>Your plans, the gang, and everything in between.</span>
        </div>
        {!unauthenticated && (
          <FriendLink href="/plans/new">
            <Plus aria-hidden="true" className="h-4 w-4" /> Cook up a plan
          </FriendLink>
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
          {!loading && plans.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FriendStat icon={CalendarDays} label="All plans" value={plans.length} />
            <FriendStat icon={Clock3} label="Polls to answer" value={polls.length} />
            <FriendStat icon={Users} label="Upcoming events" value={upcoming.length} />
          </div>
          )}
          {loading ? (
            <div className="friend-card mt-6 p-8 text-sm text-slate-400">
              Loading your plans…
            </div>
          ) : plans.length === 0 ? (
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
            <div className="mt-8 space-y-8">
              <section>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-white">Coming up</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Confirmed events on your calendar.
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-400">
                    {upcoming.length}
                  </span>
                </div>
                {upcoming.length ? (
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {upcoming.map((plan) => (
                      <PlanCard key={plan.id} plan={plan} />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-[10px] border border-dashed border-[#24382B]/20 px-4 py-5 text-sm text-slate-400">
                    No confirmed events coming up.
                  </p>
                )}
              </section>
              <section>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-white">Polls to answer</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      The squad is buffering… Add your vote to keep things moving.
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-400">
                    {polls.length}
                  </span>
                </div>
                {polls.length ? (
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {polls.map((plan) => (
                      <PlanCard key={plan.id} plan={plan} />
                    ))}
                  </div>
                ) : (
                  <div className="friend-card flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-400">
                      No open polls. Start one when you’re ready to get together.
                    </p>
                    <Link href="/plans/new" className="friend-btn friend-btn-secondary">
                      <Plus aria-hidden="true" className="h-4 w-4" />
                      Create a plan
                    </Link>
                  </div>
                )}
              </section>
              {otherPlans.length > 0 && (
                <section>
                  <div className="mb-4">
                    <h2 className="text-xl font-bold text-white">
                      Other plans
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Past meetups and plans that are no longer active.
                    </p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {otherPlans.map((plan) => (
                      <PlanCard key={plan.id} plan={plan} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </FriendShell>
  );
}

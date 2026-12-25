"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Plus,
  Trophy,
  Users,
} from "lucide-react";
import {
  FriendShell,
  FriendTitle,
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
  placeName?: string | null;
  placeAddress?: string | null;
};

export default function Sports() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [unauthenticated, setUnauthenticated] = useState(false);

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
      <FriendTitle
        eyebrow="Play together"
        title="Make game day easy."
        description="Get your crew on the same field, court or course. Your sports plans and their details live together here."
        action={
          !unauthenticated && (
            <FriendLink href="/plans/new">
              <Plus aria-hidden="true" className="h-4 w-4" />
              Host a game
            </FriendLink>
          )
        }
      />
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
            <div className="friend-card p-8 text-sm text-slate-400">
              Loading sports plans…
            </div>
          ) : plans.length ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {plans.map((plan) => (
                <Link
                  key={plan.id}
                  href={`/plans/${plan.id}`}
                  className="friend-card group p-4 transition-colors hover:border-[#24382B]/35 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8EBE1] text-[#24382B]">
                      <Trophy aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span className={`friend-chip ${plan.status === "CONFIRMED" ? "friend-chip-green" : ""}`}>
                      {plan.status === "CONFIRMED" ? "Confirmed" : "Poll open"}
                    </span>
                  </div>
                  <h2 className="mt-4 break-words text-lg font-bold text-white">
                    {plan.title}
                  </h2>
                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                    <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0" />
                    {dateTime(plan.startWindow)}
                  </p>
                  {(plan.placeName || plan.placeAddress) && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                      <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {plan.placeName || plan.placeAddress}
                      </span>
                    </p>
                  )}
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
                <FriendLink href="/plans/new">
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

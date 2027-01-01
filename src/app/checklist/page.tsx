"use client";

import { PullupSkeleton } from "@/components/pullup-skeleton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ClipboardList } from "lucide-react";
import { FriendShell, RequestError, requestJSON } from "@/components/friend-ui";

type Plan = {
  id: string;
  title: string;
  status: string;
  kind: string;
};

export default function ChecklistPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unauthenticated, setUnauthenticated] = useState(false);

  useEffect(() => {
    requestJSON<{ plans: Plan[] }>("/api/friend/plans")
      .then((value) => setPlans(value.plans))
      .catch((cause: unknown) => {
        if (cause instanceof RequestError && cause.status === 401) {
          setUnauthenticated(true);
        } else {
          setError(cause instanceof Error ? cause.message : "Unable to load checklists");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <FriendShell>
      <div className="pullup-page-heading">
        <div>
          <p>10 / CHECKLIST</p>
          <h1>Don&apos;t fumble the essentials.</h1>
          <span>Anything someone needs to bring, book or do for a plan.</span>
        </div>
      </div>
      {unauthenticated ? (
        <div className="friend-card max-w-xl p-8 text-center">
          <ClipboardList className="mx-auto h-8 w-8" />
          <h2 className="mt-4 text-xl font-bold">Sign in to manage checklists</h2>
          <Link href="/login?next=%2Fchecklist" className="friend-btn friend-btn-primary mt-5">Sign in</Link>
        </div>
      ) : error ? (
        <p role="alert" className="friend-error">{error}</p>
      ) : loading ? (
        <PullupSkeleton label="Loading checklists…" variant="plans" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {plans.length ? plans.map((plan) => (
            <Link key={plan.id} href={`/plans/${plan.id}?tab=checklist`} className="friend-card group p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="friend-chip">{plan.kind.toLowerCase()}</span>
                  <h2 className="mt-4 text-xl font-bold">{plan.title}</h2>
                  <p className="mt-2 text-sm text-slate-400">{plan.status === "CONFIRMED" ? "Confirmed plan" : "Plan checklist"}</p>
                </div>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          )) : (
            <div className="friend-card p-8 text-center">
              <h2 className="text-xl font-bold">No plans yet</h2>
              <p className="mt-2 text-sm text-slate-400">Create a plan to start a checklist.</p>
              <Link href="/plans/new" className="friend-btn friend-btn-primary mt-5">Create a plan</Link>
            </div>
          )}
        </div>
      )}
    </FriendShell>
  );
}

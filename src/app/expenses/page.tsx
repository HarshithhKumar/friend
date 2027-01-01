"use client";

import { PullupSkeleton } from "@/components/pullup-skeleton";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ReceiptIndianRupee, Search, Users } from "lucide-react";
import { FriendShell, INR, requestJSON, RequestError } from "@/components/friend-ui";

type Plan = { id: string; title: string; kind: string; status: string; memberCount: number; budgetPaise?: number | null; startWindow: string };

export default function ExpensesPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unauthenticated, setUnauthenticated] = useState(false);
  useEffect(() => {
    requestJSON<{ plans: Plan[] }>("/api/friend/plans").then(result => setPlans(result.plans)).catch((cause: unknown) => {
      if (cause instanceof RequestError && cause.status === 401) setUnauthenticated(true);
      else setError(cause instanceof Error ? cause.message : "Unable to load plans");
    }).finally(() => setLoading(false));
  }, []);
  const shown = plans.filter(plan => plan.title.toLowerCase().includes(query.trim().toLowerCase()));
  return <FriendShell>
    <div className="pullup-page-heading"><div><p>Your group expenses</p><h1>Settle the tab.</h1><span>See what everyone spent, split the bill and track confirmed payments.</span></div><Link className="friend-btn friend-btn-secondary" href="/account">Payment profile</Link></div>
    {loading ? <PullupSkeleton label="Loading your plans…" variant="plans" /> : unauthenticated ? <div className="friend-card p-7"><h2 className="text-xl font-bold">Sign in to view expenses</h2><Link href="/login?next=%2Fexpenses" className="friend-btn friend-btn-primary mt-4">Sign in</Link></div> : error ? <p role="alert" className="friend-error">{error}</p> : <>
      <div className="v32-expense-banner"><div><ReceiptIndianRupee size={30}/><h2>No mystery math.</h2><p>Choose a meetup to open its ledger. Payments are recorded only when the recipient confirms receipt.</p></div><div><strong>{plans.length}</strong><span>Plans to review</span></div></div>
      <section className="mt-6 space-y-4"><div className="v32-section-head"><h2>Plan ledgers</h2><label className="v31-plan-search"><Search size={17}/><input type="search" aria-label="Search expense plans" placeholder="Find a meetup…" value={query} onChange={e => setQuery(e.target.value)}/></label></div>
        {shown.length ? <div className="v32-sport-grid">{shown.map(plan => <Link key={plan.id} href={`/plans/${plan.id}?tab=money`} className="v32-expense-link"><div className="v32-expense-icon"><ReceiptIndianRupee size={22}/></div><div><span>{plan.kind.toLowerCase()} · {plan.status.toLowerCase()}</span><h3>{plan.title}</h3><p><Users size={14}/> {plan.memberCount} joined · {plan.budgetPaise == null ? "No budget set" : INR(plan.budgetPaise) + " budget"}</p></div><ArrowRight size={20}/></Link>)}</div> : <div className="friend-card p-6"><p>{query ? "No matching plans." : "Create a meetup to start tracking its expenses."}</p>{!query && <Link className="friend-btn friend-btn-primary mt-4" href="/plans/new"><CalendarDays size={16}/> Create a plan</Link>}</div>}
      </section>
    </>}
    <div className="mt-7 text-sm"><Link href="/pro" className="font-semibold underline">PullUp membership and host tools</Link></div>
  </FriendShell>;
}

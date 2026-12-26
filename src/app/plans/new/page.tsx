"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import {
  FriendShell,
  FriendButton,
  requestJSON,
  RequestError,
} from "@/components/friend-ui";
const localInput = (date: Date) => {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};
type Group = { id: string; name: string };
export default function NewPlan() {
  const router = useRouter();
  const [title, setTitle] = useState(""),
    [kind, setKind] = useState("HANGOUT"),
    [desc, setDesc] = useState(""),
    [from, setFrom] = useState(() =>
      localInput(new Date(Date.now() + 86400000)),
    ),
    [to, setTo] = useState(() =>
      localInput(new Date(Date.now() + 4 * 86400000)),
    ),
    [duration, setDuration] = useState(120),
    [dailyFrom, setDailyFrom] = useState("16:00"),
    [dailyTo, setDailyTo] = useState("23:00"),
    [min, setMin] = useState(2),
    [max, setMax] = useState(20),
    [groupId, setGroupId] = useState(""),
    [autoConfirm, setAutoConfirm] = useState(false),
    [budget, setBudget] = useState(""),
    [groups, setGroups] = useState<Group[]>([]),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false),
    [checkingAccess, setCheckingAccess] = useState(true),
    [unauthenticated, setUnauthenticated] = useState(false),
    [returnTo, setReturnTo] = useState("/plans/new");
  useEffect(() => {
    Promise.resolve()
      .then(() => {
        setReturnTo(`${window.location.pathname}${window.location.search}`);
        return requestJSON<{ groups: Group[] }>("/api/friend/groups");
      })
      .then((v) => {
        setGroups(v.groups);
        const chosen = new URLSearchParams(window.location.search).get("group");
        if (chosen && v.groups.some((g) => g.id === chosen)) setGroupId(chosen);
      })
      .catch((cause: unknown) => {
        if (cause instanceof RequestError && cause.status === 401) {
          setUnauthenticated(true);
          return;
        }
        setError(
          cause instanceof Error ? cause.message : "Unable to load your groups",
        );
      })
      .finally(() => setCheckingAccess(false));
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const data = await requestJSON<{ planId: string }>("/api/friend/plans", {
        method: "POST",
        body: JSON.stringify({
          title,
          description: desc,
          kind,
          startWindow: new Date(from).toISOString(),
          endWindow: new Date(to).toISOString(),
          durationMinutes: duration,
          slotMinutes: 60,
          dailyStartMinute:
            Number(dailyFrom.slice(0, 2)) * 60 + Number(dailyFrom.slice(3)),
          dailyEndMinute:
            Number(dailyTo.slice(0, 2)) * 60 + Number(dailyTo.slice(3)),
          timeZone:
            Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata",
          minAttendees: min,
          maxAttendees: max,
          autoConfirm,
          ...(budget ? { budgetPaise: Math.round(Number(budget) * 100) } : {}),
          ...(groupId ? { groupId } : {}),
        }),
      });
      router.push(`/plans/${data.planId}`);
    } catch (err) {
      if (err instanceof RequestError && err.status === 401) {
        setUnauthenticated(true);
      } else {
        setError(err instanceof Error ? err.message : "Could not create plan");
      }
    } finally {
      setSaving(false);
    }
  }
  return (
    <FriendShell>
      <Link
        href="/plans"
        className="mb-5 inline-flex items-center gap-2 text-sm text-[#536747]"
      >
        <ArrowLeft className="h-4 w-4" /> My plans
      </Link>
      <div className="pullup-page-heading">
        <div>
          <p>02 / NEW PLAN</p>
          <h1>Cook up a plan.</h1>
          <span>Start with the basics. Your friends can vote on the rest.</span>
        </div>
      </div>
      {checkingAccess ? (
        <div className="friend-card mx-auto max-w-4xl p-8 text-sm text-slate-400">
          Getting your plan space ready…
        </div>
      ) : unauthenticated ? (
        <section className="friend-card mx-auto max-w-xl p-7 text-center sm:p-10">
          <Users aria-hidden="true" className="mx-auto h-9 w-9" />
          <h2 className="mt-4 text-xl font-bold text-white">
            Sign in to cook up a plan
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Sign in first, then you’ll land right back here.
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(returnTo)}`}
            className="friend-btn friend-btn-primary mt-5"
          >
            Sign in
          </Link>
        </section>
      ) : (
      <form
        onSubmit={submit}
        className="pullup-plan-form mx-auto grid max-w-4xl gap-6 max-md:w-full max-md:max-w-none max-md:grid-cols-1 lg:grid-cols-[1.5fr_0.8fr]"
      >
        <div className="friend-card space-y-6 p-6 sm:p-8">
          <div>
            <label className="friend-label">Give your plan a name</label>
            <input
              className="friend-input"
              required
              minLength={3}
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Friday night football"
            />
          </div>
          <div>
            <label className="friend-label">What&apos;s the occasion?</label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["HANGOUT", "🎉", "Hangout"],
                ["SPORTS", "🏸", "Sports"],
                ["TRIP", "🏕️", "Trip"],
                ["OTHER", "✨", "Other"],
              ].map(([v, emoji, label]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setKind(v)}
                  className={`rounded-[10px] border p-4 text-center transition ${kind === v ? "border-[#24382B] bg-[#EEF3D9] text-[#24382B]" : "border-[#24382B]/10 bg-[#FBFAF5] text-slate-400 hover:border-[#24382B]/30"}`}
                >
                  <span className="block text-2xl">{emoji}</span>
                  <span className="mt-2 block text-xs font-semibold">
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="friend-label">More details (optional)</label>
            <textarea
              className="friend-input min-h-24 resize-y"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              maxLength={1000}
              placeholder="Anything your friends should know?"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="friend-label">
                Earliest possible date/time
              </label>
              <input
                type="datetime-local"
                className="friend-input"
                required
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="friend-label">Latest possible date/time</label>
              <input
                type="datetime-local"
                className="friend-input"
                required
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="friend-label">
                Preferred hours (each day, from)
              </label>
              <input
                type="time"
                className="friend-input"
                value={dailyFrom}
                onChange={(e) => setDailyFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="friend-label">Preferred hours (to)</label>
              <input
                type="time"
                className="friend-input"
                value={dailyTo}
                onChange={(e) => setDailyTo(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="friend-label">Duration</label>
              <select
                className="friend-input"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                {[30, 60, 90, 120, 180, 240, 360].map((v) => (
                  <option key={v} value={v}>
                    {v < 60 ? `${v} min` : `${v / 60} hours`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="friend-label">Minimum friends</label>
              <input
                className="friend-input"
                type="number"
                min="1"
                max="100"
                value={min}
                onChange={(e) => setMin(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="friend-label">Max friends</label>
              <input
                className="friend-input"
                type="number"
                min="1"
                max="100"
                value={max}
                onChange={(e) => setMax(Number(e.target.value))}
              />
            </div>
          </div>
          <div>
            <label className="friend-label">
              Approx. group budget (₹, optional)
            </label>
            <input
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              className="friend-input"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. 2000"
            />
          </div>
          <label className="flex items-center gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              className="accent-[#24382B]"
              checked={autoConfirm}
              onChange={(e) => setAutoConfirm(e.target.checked)}
            />{" "}
            Automatically confirm once enough people vote YES
          </label>
          <div>
            <label className="friend-label">Add to a group (optional)</label>
            <select
              className="friend-input"
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
            >
              <option value="">No group · share individually</option>
              {groups.map((g) => (
                <option value={g.id} key={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          {error && <p className="friend-error">{error}</p>}
          <FriendButton type="submit" disabled={saving}>
            {saving ? "Cooking…" : "Cook up a plan"}
            <ArrowRight className="h-4 w-4" />
          </FriendButton>
        </div>
        <aside className="space-y-4">
          <div className="friend-card p-6">
            <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#E8EBE1] text-[#536747]">
              <Sparkles />
            </div>
            <h2 className="text-lg font-bold text-white">
              Here&apos;s the flow
            </h2>
            <div className="mt-5 space-y-5">
              {[
                { icon: CalendarDays, text: "Create a flexible date range" },
                {
                  icon: Users,
                  text: "Invite friends by sharing a private link",
                },
                { icon: Clock3, text: "Compare votes and lock in a time" },
                { icon: MapPin, text: "Choose a venue and split costs" },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="rounded-lg bg-[#E8EBE1] p-2 text-[#536747]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="pt-1 text-sm leading-6 text-slate-300">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <p className="px-2 text-xs leading-5 text-slate-500">
            Your invites are private. Only people you invite and who join can
            see the group&apos;s details and expenses.
          </p>
        </aside>
      </form>
      )}
    </FriendShell>
  );
}

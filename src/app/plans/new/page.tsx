"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { candidateTimes } from "@/lib/friend-schedule";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Check,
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
const steps = ["The plan", "The timing", "The crew", "Review"];
const occasions = [
  ["HANGOUT", "🎉", "Hangout"], ["SPORTS", "🏸", "Sports"],
  ["TRIP", "🏕️", "Trip"], ["OTHER", "✨", "Other"],
];
const minutes = (value: string) => { const [h, m] = value.split(":").map(Number); return h * 60 + m; };
const friendlyDate = (value: string) => value && Number.isFinite(new Date(value).getTime()) ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Not set";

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
  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState("");
  useEffect(() => {
    Promise.resolve()
      .then(() => {
        setReturnTo(`${window.location.pathname}${window.location.search}`);
        const kindParam = new URLSearchParams(window.location.search).get("kind");
        if (kindParam && occasions.some(([value]) => value === kindParam)) setKind(kindParam);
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
  function validation(which: number): string {
    if (which === 0 && title.trim().length < 3) return "Give your plan a name of at least 3 characters.";
    if (which === 1) {
      const start = new Date(from), end = new Date(to);
      if (!Number.isFinite(+start) || !Number.isFinite(+end) || +start < Date.now() - 3600000 || end <= start || +end - +start > 14 * 86400000) return "Choose a future time window of up to 14 days. The latest time must be after the earliest.";
      const morning = minutes(dailyFrom), evening = minutes(dailyTo);
      if (!Number.isFinite(morning) || !Number.isFinite(evening) || morning > 1380 || evening < 60 || evening - morning < duration) return "Your preferred hours need to fit the entire meetup duration.";
      const slots = candidateTimes(start, end, duration, 60, 121, { dailyStartMinute: morning, dailyEndMinute: evening, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata" });
      if (!slots.length || slots.length > 120) return "Adjust the date range or preferred hours to create between 1 and 120 voting options.";
    }
    if (which === 2) {
      if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max > 100 || min > max) return "Choose a minimum and maximum of 1–100 friends, with minimum no greater than maximum.";
      if (budget && (!Number.isFinite(Number(budget)) || Number(budget) < 0 || Number(budget) > 1000000)) return "Enter a group budget between ₹0 and ₹10,00,000.";
    }
    return "";
  }
  function moveTo(next: number) {
    setStep(next);
    setStepError("");
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    const issue = validation(step);
    if (issue) { setStepError(issue); return; }
    if (step < 3) { moveTo(step + 1); return; }
    for (let i = 0; i < 3; i++) {
      const issue = validation(i);
      if (issue) { setStep(i); setStepError(issue); return; }
    }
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
          <p>Make a meetup</p>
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
        className="v31-wizard"
      >
        <div className="v31-wizard-main">
          <ol className="v31-stepper" aria-label="Plan creation progress">
            {steps.map((label, index) => <li key={label}><button type="button" disabled={index > step || saving} aria-current={index === step ? "step" : undefined} onClick={() => moveTo(index)}><span>{index < step ? <Check size={15} /> : index + 1}</span><b>{label}</b></button></li>)}
          </ol>
          <div className="friend-card v31-step-card space-y-6" key={step}>
          <div><p className="v31-step-count">Step {step + 1} of 4</p><h2>{["What are we doing?", "When are we free?", "Who’s pulling up?", "Ready to send it?"][step]}</h2></div>
          {step === 0 && <>
          <div>
            <label className="friend-label" htmlFor="plan-title">Give your plan a name</label>
              <input id="plan-title"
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
            <p className="friend-label">What&apos;s the occasion?</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {occasions.map(([v, emoji, label]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setKind(v)}
                  aria-pressed={kind === v}
                  className="v31-kind"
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
            <label className="friend-label" htmlFor="plan-details">More details (optional)</label>
              <textarea id="plan-details"
              className="friend-input min-h-24 resize-y"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              maxLength={1000}
              placeholder="Anything your friends should know?"
            />
          </div>
          </>}
          {step === 1 && <>
          <p className="v31-help">Pick a date range up to 14 days. Friends will vote on the hourly options inside your preferred hours.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="friend-label" htmlFor="plan-start">
                Earliest possible date/time
              </label>
              <input id="plan-start"
                type="datetime-local"
                className="friend-input"
                required
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="friend-label" htmlFor="plan-end">Latest possible date/time</label>
              <input id="plan-end"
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
              <label className="friend-label" htmlFor="plan-daily-start">
                Preferred hours (each day, from)
              </label>
              <input id="plan-daily-start"
                type="time"
                className="friend-input"
                value={dailyFrom}
                onChange={(e) => setDailyFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="friend-label" htmlFor="plan-daily-end">Preferred hours (to)</label>
              <input id="plan-daily-end"
                type="time"
                className="friend-input"
                value={dailyTo}
                onChange={(e) => setDailyTo(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="friend-label" htmlFor="plan-duration">Duration</label>
              <select id="plan-duration"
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
          </div>
          </>}
          {step === 2 && <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="friend-label" htmlFor="plan-minimum">Minimum friends</label>
              <input id="plan-minimum"
                className="friend-input"
                type="number"
                min="1"
                max="100"
                value={min}
                onChange={(e) => setMin(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="friend-label" htmlFor="plan-12546">Max friends</label>
              <input id="plan-12546"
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
            <label className="friend-label" htmlFor="plan-12914">
              Approx. group budget (₹, optional)
            </label>
              <input id="plan-12914"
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
            <label className="friend-label" htmlFor="plan-13735">Add to a group (optional)</label>
              <select id="plan-13735"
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
          </>}
          {step === 3 && <div className="v31-review">
            <div><span>Occasion</span><strong>{occasions.find(([v]) => v === kind)?.[2]}</strong></div>
            <div><span>Poll window</span><strong>{friendlyDate(from)} – {friendlyDate(to)}</strong></div>
            <div><span>Preferred hours</span><strong>{dailyFrom}–{dailyTo} · {duration} min</strong></div>
            <div><span>Attendance</span><strong>{min}–{max} friends</strong></div>
            <div><span>Budget</span><strong>{budget ? "₹" + Number(budget).toLocaleString("en-IN") : "Not set"}</strong></div>
            <div><span>Group</span><strong>{groups.find(g => g.id === groupId)?.name || "Share individually"}</strong></div>
            <div><span>Automatic confirmation</span><strong>{autoConfirm ? "On" : "Off"}</strong></div>
            {desc && <div><span>Details</span><strong>{desc}</strong></div>}
          </div>}
          {stepError && <p role="alert" className="friend-error">{stepError}</p>}
          {error && <p role="alert" className="friend-error">{error}</p>}
          <div className="v31-wizard-actions">
            {step > 0 && <FriendButton type="button" variant="secondary" onClick={() => moveTo(step - 1)} disabled={saving}><ArrowLeft size={16}/> Back</FriendButton>}
            <FriendButton type="submit" disabled={saving}>
              {saving ? "Cooking…" : step === 3 ? "Create availability poll" : "Continue"} <ArrowRight size={16}/>
            </FriendButton>
          </div>
          </div>
        </div>
        <aside className="v31-preview">
          <div className="v31-ticket-preview">
            <div className="v31-ticket-preview-top"><span>YOUR NEXT LINK-UP</span><span>{occasions.find(([v]) => v === kind)?.[1]}</span></div>
            <h2>{title.trim() || "Your plan goes here"}</h2>
            <p>{occasions.find(([v]) => v === kind)?.[2]} · {duration} min</p>
            <div className="v31-ticket-preview-details"><CalendarDays size={18}/><span>{friendlyDate(from)}</span><Users size={18}/><span>{min}–{max} friends</span></div>
          </div>
          <div className="friend-card p-5 v31-how">
            <h3>What happens next?</h3>
            <p><Users size={17}/> Invite the crew with a private link.</p>
            <p><Clock3 size={17}/> Vote on the best time together.</p>
            <p><MapPin size={17}/> Pick a venue and split costs.</p>
          </div>
        </aside>
      </form>
      )}
    </FriendShell>
  );
}

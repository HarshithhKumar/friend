import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  Check,
  MapPin,
  Users,
  Wallet,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { FriendShell, FriendLink } from "@/components/friend-ui";

const steps = [
  {
    icon: CalendarDays,
    title: "Find a time",
    description:
      "Share a poll and let everyone mark the times that work for them.",
    step: "01",
  },
  {
    icon: MapPin,
    title: "Pick your place",
    description:
      "Choose a venue together and keep the details with the plan.",
    step: "02",
  },
  {
    icon: Users,
    title: "Bring your people",
    description:
      "Invite your circle, track RSVPs and know who’s in.",
    step: "03",
  },
];

export default async function Landing() {
  const user = await getSessionUser();
  return (
    <FriendShell className="landing-page">
      <section className="grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <div>
          <div className="friend-pill">Less yapping. More linking.</div>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.03] tracking-[-0.045em] text-white sm:text-6xl xl:text-7xl">
            Make it out of the
            <span className="friend-gradient-text block">group chat.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
            Find a time, pick a place and get your people together without the
            endless back-and-forth.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <FriendLink href={user ? "/plans/new" : "/register"}>
              {user ? "Create a plan" : "Get started"}
            </FriendLink>
            <Link
              className="friend-btn friend-btn-secondary"
              href="/plans"
            >
              Explore plans <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-slate-400">
            <Check aria-hidden="true" className="h-4 w-4 text-[#536747]" />
            Free to plan with your group
          </p>
        </div>

        <div className="friend-card relative overflow-hidden p-5 sm:p-7">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="friend-eyebrow">One plan, three steps</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                From “we should” to “see you there.”
              </h2>
            </div>
            <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D3F153] text-[#24382B] sm:flex">
              <ArrowDownRight aria-hidden="true" className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-7 divide-y divide-[#24382B]/10">
            {steps.map(({ icon: Icon, title, description, step }) => (
              <div
                key={step}
                className="grid grid-cols-[36px_1fr] gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[42px_1fr_auto] sm:items-center"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8EBE1] text-[#24382B]">
                  <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-400">
                    {description}
                  </p>
                </div>
                <span className="hidden text-xs font-semibold tracking-wide text-slate-400 sm:block">
                  {step}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between gap-4 rounded-lg bg-[#E8EBE1] p-4">
            <div>
              <p className="text-sm font-semibold text-[#24382B]">
                And the shared costs?
              </p>
              <p className="mt-1 text-xs text-[#657267]">
                Keep contributions clear, right alongside the plan.
              </p>
            </div>
            <Wallet aria-hidden="true" className="h-5 w-5 shrink-0 text-[#24382B]" />
          </div>
        </div>
      </section>

      <section className="border-t border-[#24382B]/12 py-10 sm:py-14">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
          <div>
            <p className="friend-eyebrow">Everything in one place</p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              The details handled. The good part, yours.
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            Availability polls, private group invites, venue details and shared
            expenses stay connected to the same plan—so nobody has to piece the
            meetup together across chats.
          </p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: CalendarDays, title: "Availability", copy: "Find a time that works for the group." },
            { icon: Users, title: "Group invites", copy: "Keep your circles private and organized." },
            { icon: MapPin, title: "Venue details", copy: "Choose a place and share it with everyone." },
            { icon: Wallet, title: "Shared expenses", copy: "Track contributions and settle clearly." },
          ].map(({ icon: Icon, title, copy }) => (
            <article key={title} className="friend-card p-4 sm:p-5">
              <Icon aria-hidden="true" className="h-5 w-5 text-[#536747]" />
              <h3 className="mt-4 font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="my-8 flex flex-col gap-5 rounded-[10px] bg-[#24382B] p-6 text-[#F5F4ED] sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#D3F153]">
            Your next meetup starts here
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Less yapping. More linking.
          </h2>
        </div>
        <FriendLink href={user ? "/plans/new" : "/register"}>
          Start a plan
        </FriendLink>
      </section>
    </FriendShell>
  );
}

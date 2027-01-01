import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, CalendarDays, Check, MapPin, Users, Wallet } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { PullupLandingEnhancer } from "@/components/pullup-landing-enhancer";
import { PullupVotingDemo } from "@/components/pullup-voting-demo";
import { PullupSplitDemo } from "@/components/pullup-split-demo";

export default async function Landing() {
  const user = await getSessionUser();
  const start = user ? "/plans/new" : "/register";
  return (
    <div className="v3-landing">
      <section className="v3-hero">
        <Image src="/pullup-ui-v2/court-crew.webp" alt="" fill sizes="(min-width: 1600px) 1504px, 92vw" preload className="v3-hero-image" />
        <div className="v3-hero-shade" />
        <div className="v3-hero-inner">
          <div className="v3-hero-copy">
            <p className="v3-kicker"><span className="v3-live-dot" /> The offline club</p>
            <h1>Make it out of the <em>group chat.</em></h1>
            <p className="v3-hero-lede">Find the time. Rally your people. Go do the thing.</p>
            <div className="v3-hero-actions">
              <Link href={start} className="v3-action">Cook up a plan <ArrowRight aria-hidden="true" /></Link>
              <a href="#how-it-works" className="v3-ghost-action">See how it works <ArrowDownRight aria-hidden="true" /></a>
            </div>
          </div>
          <div className="v3-hero-ticket" aria-label="Illustrative meetup ticket">
            <div className="v3-ticket-top"><span>THE WEEKEND IS CALLING</span><span>IRL</span></div>
            <div className="v3-ticket-big">You’re in.</div>
            <div className="v3-ticket-foot"><span><Check aria-hidden="true" /> Plan together</span><span><Users aria-hidden="true" /> Show up</span></div>
          </div>
        </div>
      </section>
      <div className="v3-ribbon">
        <div>Less yapping. <span>More linking.</span></div>
        <a href="#how-it-works" aria-label="Discover how PullUp works"><ArrowDownRight aria-hidden="true" /></a>
      </div>
      <PullupLandingEnhancer />
      <section id="how-it-works" className="v3-section v3-poll-section v3-reveal">
        <div className="v3-story-copy">
          <p className="v3-kicker"><CalendarDays aria-hidden="true" /> Find the overlap</p>
          <h2>The group chat<br />is not a <em>calendar.</em></h2>
          <p>Everyone has a life. Drop the times that work, vote, and let PullUp surface the best overlap. Save your weekly availability and never fill out the same poll twice.</p>
          <Link href="/availability" className="v3-action v3-action-dark">Set availability <ArrowRight aria-hidden="true" /></Link>
        </div>
        <PullupVotingDemo />
      </section>
      <section id="venue" className="v3-place v3-reveal">
        <div className="v3-place-photo">
          <Image src="/pullup-ui-v2/lifestyle-football.webp" alt="Friends enjoying an outdoor football session" fill sizes="(max-width: 767px) 100vw, 58vw" />
          <div className="v3-place-tag"><MapPin aria-hidden="true" /> Good times are out there.</div>
        </div>
        <div className="v3-place-content">
          <p className="v3-kicker"><MapPin aria-hidden="true" /> Pick the spot</p>
          <h2>Meet in the<br /><em>middle.</em></h2>
          <p>Explore venues, share a location and find a convenient meeting area for your crew. Check the weather and keep a backup plan.</p>
          <Link href="/discover" className="v3-action">Explore venues <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>
      <section id="expenses" className="v3-section v3-expense-section v3-reveal">
        <div className="v3-story-copy">
          <p className="v3-kicker"><Wallet aria-hidden="true" /> Split the bill</p>
          <h2>Friends, not<br /><em>accountants.</em></h2>
          <p>Keep real expenses with the plan, choose equal or custom splits, and log settlements once the recipient confirms payment. No awkward math in the chat.</p>
          <Link href="/plans" className="v3-action v3-action-dark">View your plans <ArrowRight aria-hidden="true" /></Link>
        </div>
        <PullupSplitDemo />
      </section>
      <section id="crew" className="v3-crew v3-reveal">
        <div className="v3-crew-photo"><Image src="/pullup-ui-v2/dinner-with-friends.webp" alt="Friends sharing a meal together" fill sizes="(max-width: 767px) 100vw, 50vw" /></div>
        <div className="v3-crew-copy">
          <p className="v3-kicker"><Users aria-hidden="true" /> Bring the crew</p>
          <h2>Plans are better<br />with <em>people.</em></h2>
          <p>Private groups, invitations, RSVPs, waitlists and shared checklists. Keep everyone in the loop without another hundred messages.</p>
          <Link href="/groups" className="v3-action v3-action-dark">Assemble the crew <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="v3-outro v3-reveal">
        <h2>See you<br />out there<span>.</span></h2>
        <Link href={start} className="v3-action v3-action-dark">Make a plan <ArrowRight aria-hidden="true" /></Link>
      </section>
    </div>
  );
}

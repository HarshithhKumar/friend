import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, MapPin, Wallet } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { PullupLandingEnhancer } from "@/components/pullup-landing-enhancer";
import { PullupVotingDemo } from "@/components/pullup-voting-demo";

export default async function Landing() {
  const user = await getSessionUser();
  return (
    <div className="pullup-landing">
      <section className="pullup-hero">
        <div className="pullup-hero-copy">
          <p className="pullup-eyebrow"><span /> THE OFFLINE CLUB</p>
          <h1>Make it out<br />of the<br /><em>group chat.</em></h1>
          <p className="pullup-hero-lede">Pick a time, find a spot, split the bill.<br />Actually see your friends.</p>
          <div className="pullup-hero-actions">
            <Link href={user ? "/plans/new" : "/register"} className="pullup-primary">
              Cook up a plan <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="#how-it-works" className="pullup-plain">See how it works <span>↓</span></Link>
          </div>
          <p className="pullup-hero-proof">GOOD PLANS. BETTER COMPANY.</p>
        </div>
        <div className="pullup-hero-photo" aria-label="Friends walking out together">
          <Image
            src="/pullup-ui-v2/court-crew.png"
            alt="Friends heading out together"
            fill
            sizes="(max-width: 767px) 100vw, 54vw"
            priority
          />
          <div className="pullup-photo-label"><span>01</span> / SAT 9 JAN, IRL</div>
        </div>
      </section>

      <nav className="pullup-story-nav" aria-label="Landing page sections">
        <a href="#how-it-works"><span>01</span> Find the overlap</a>
        <a href="#venue"><span>02</span> Pick the spot</a>
        <a href="#expenses"><span>03</span> Split the bill</a>
        <a href="/register"><span>04</span> Show up</a>
      </nav>

      <section id="how-it-works" className="pullup-story-section pullup-reveal">
        <div className="pullup-story-copy">
          <p className="pullup-section-index">01 / FIND THE OVERLAP</p>
          <h2>Stop texting.<br />Start choosing.</h2>
          <p>Drop the dates that work. Everyone marks yes, maybe or absolutely not. PullUp does the group-chat diplomacy.</p>
          <Link href="/availability" className="pullup-primary">Find the overlap <ArrowRight aria-hidden="true" /></Link>
        </div>
        <PullupVotingDemo />
      </section>

      <section id="venue" className="pullup-story-section pullup-story-dark pullup-reveal">
        <div className="pullup-story-copy">
          <p className="pullup-section-index">02 / PICK THE SPOT</p>
          <h2>A place for<br />every kind<br />of plan.</h2>
          <p>Sports, coffee, dinner, or a very specific side quest. Save the venue details right beside the plan.</p>
          <Link href="/discover" className="pullup-primary">Discover venues <ArrowRight aria-hidden="true" /></Link>
        </div>
        <div className="pullup-venue-demo">
          <MapPin aria-hidden="true" />
          <div>
            <span>NEAREST PICK</span>
            <h3>Community courts</h3>
            <p>Open late · 1.8 km</p>
          </div>
          <Link href="/discover" className="pullup-primary">Choose spot</Link>
        </div>
      </section>

      <section id="expenses" className="pullup-story-section pullup-reveal">
        <div className="pullup-story-copy">
          <p className="pullup-section-index">03 / SPLIT THE BILL</p>
          <h2>Share the tab.<br />Not the awkwardness.</h2>
          <p>Add the expense once. PullUp keeps equal and custom splits clear, so settling up stays in the friend zone.</p>
          <Link href="/pro" className="pullup-primary">Split expenses <Wallet aria-hidden="true" /></Link>
        </div>
        <div className="pullup-expense-demo">
          <div className="pullup-expense-total"><span>TOTAL</span><strong>₹2,400</strong></div>
          {[
            ["Aarav", "₹800", "Paid"],
            ["Meera", "₹800", "Paid"],
            ["You", "₹800", "Due"],
          ].map(([name, amount, state]) => (
            <div className="pullup-expense-row" key={name}>
              <span className="pullup-avatar">{name.charAt(0)}</span>
              <b>{name}</b>
              <strong>{amount}</strong>
              <small>{state}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="pullup-final">
        <CalendarDays aria-hidden="true" />
        <p>YOUR NEXT GOOD STORY</p>
        <h2>Is one plan away.</h2>
        <Link href={user ? "/plans/new" : "/register"} className="pullup-primary">
          {user ? "Create a plan" : "Get on the list"} <ArrowRight aria-hidden="true" />
        </Link>
      </section>
      <PullupLandingEnhancer />
    </div>
  );
}

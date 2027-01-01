"use client";
import { useState } from "react";
import { Check, CalendarDays } from "lucide-react";

const options = [
  { day: "Fri", time: "7 PM", votes: 2 },
  { day: "Sat", time: "5 PM", votes: 4 },
  { day: "Sun", time: "11 AM", votes: 3 },
];

export function PullupVotingDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const ranked = options.map((option) => ({ ...option, total: option.votes + Number(selected === option.day) }));
  const bestCount = Math.max(...ranked.map((option) => option.total));
  return (
    <div className="v3-demo v3-poll-demo">
      <div className="v3-demo-top"><span>Try a sample poll</span><CalendarDays aria-hidden="true" /></div>
      <div className="v3-chat-sample">
        <span>Saturday?</span><span>Working 😭</span><span>Time for a poll.</span>
      </div>
      <div className="v3-demo-title"><h3>Weekend hangout</h3><p>Pick a time and watch the votes change.</p></div>
      {ranked.map(({ day, time, total }) => (
        <button className="v3-poll-choice" type="button" key={day} aria-pressed={selected === day} onClick={() => setSelected((previous) => previous === day ? null : day)}>
          <span className="v3-poll-day">{day}<small>{time}</small></span>
          <span className="v3-poll-track"><span style={{width: `${total / 6 * 100}%`}} /></span>
          <span className="v3-poll-count">{total} votes{total === bestCount && <small>Leading</small>}</span>
          <span className="v3-poll-check">{selected === day && <Check aria-hidden="true" size={16} />}</span>
        </button>
      ))}
      <p className="v3-demo-note" aria-live="polite">{selected ? `Your demo vote: ${selected}. No account needed.` : "This demo does not create or save a real poll."}</p>
    </div>
  );
}

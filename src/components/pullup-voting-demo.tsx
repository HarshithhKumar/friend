"use client";

import { useState } from "react";

export function PullupVotingDemo() {
  const [selected, setSelected] = useState("SAT");
  const options = [
    ["FRI", "9", "YES", "3"],
    ["SAT", "10", "BEST", "5"],
    ["SUN", "11", "MAYBE", "2"],
  ] as const;

  return (
    <div className="pullup-vote-demo pullup-reveal">
      <div className="pullup-chat-transition" aria-label="Group chat transforming into a poll">
        <span className="pullup-chat-bubble">“Same time this weekend?”</span>
        <span className="pullup-chat-bubble is-lime">Dropped a poll instead ↘</span>
      </div>
      {options.map(([day, date, status, votes]) => (
        <button
          className={`pullup-vote-option ${selected === day ? "is-selected" : ""}`}
          type="button"
          key={day}
          aria-pressed={selected === day}
          onClick={() => setSelected(day)}
        >
          <span><small>{day}</small><strong>{date}</strong></span>
          <span className={status === "BEST" ? "is-best" : ""}>{status}</span>
          <b>{selected === day ? "Your pick" : `${votes} votes`}</b>
        </button>
      ))}
    </div>
  );
}

import { FriendShell, FriendTitle, FriendLink } from "@/components/friend-ui";
const questions = [
  [
    "Can I plan activities besides sports?",
    "Yes. Create a hangout, trip or sports session. The new friend planner is free to create and share plans.",
  ],
  [
    "Does everyone need an account?",
    "To vote, join the group and track expenses, each person signs in. Invite links direct them back to the plan after login or registration.",
  ],
  [
    "How does the best time get chosen?",
    "Members vote YES, MAYBE or NO. The app ranks candidate time windows by available participants, with a small fairness tie-break that favors friends who have historically been accommodated less.",
  ],
  [
    "How does automatic confirmation work?",
    "Optional auto-confirm waits until every joined friend has submitted a vote for at least one candidate and the selected slot reaches your minimum YES count. The organizer may confirm manually at any time.",
  ],
  [
    "Can friends see my exact location?",
    "No individual member locations are shared from the midpoint tool. Coordinates are rounded to approximately a kilometer before storage, then an aggregate midpoint is shown only when two or more members opt in. You can remove your contribution.",
  ],
  [
    "Can we book a turf directly?",
    "Not yet. Search places, save a venue pin and open it in Google Maps. Contact the venue to confirm its price and time availability before paying.",
  ],
  [
    "Does the website transfer money?",
    "No. It records expenses and balances in INR, opens an external UPI payment link if available, and the recipient confirms whether the payment arrived.",
  ],
  [
    "What happens if someone cancels?",
    "When a joined member with no expense obligations leaves, the first waitlisted friend is promoted automatically. If a member has existing expense or settlement history, they cannot leave this plan in the current version.",
  ],
  [
    "What about rain?",
    "Opening a saved venue requests a short weather forecast. A rain risk is highlighted and organizers can set a backup time and note. There are no automatic push weather alerts in this version.",
  ],
];
export default function Help() {
  return (
    <FriendShell>
      <FriendTitle
        eyebrow="The helpful stuff"
        title="Frequently asked questions"
        description="Simple answers to the questions that come up when planning with a group."
      />
      <div className="mx-auto max-w-3xl space-y-3">
        {questions.map(([q, a]) => (
          <details key={q} className="friend-card group p-5">
            <summary className="cursor-pointer font-bold text-white marker:text-[#D3F153]">
              {q}
            </summary>
            <p className="mt-3 text-sm leading-7 text-slate-300">{a}</p>
          </details>
        ))}
      </div>
      <div className="mt-8 text-center">
        <FriendLink href="/plans">Back to planning</FriendLink>
      </div>
    </FriendShell>
  );
}

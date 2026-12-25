import { FriendShell, FriendTitle } from "@/components/friend-ui";
export default function Privacy() {
  return (
    <FriendShell>
      <FriendTitle
        eyebrow="Privacy"
        title="Privacy notice — draft"
        description="This notice must be reviewed and completed by the deployment owner before launch."
      />
      <article className="friend-card mx-auto max-w-3xl space-y-5 p-7 text-sm leading-7 text-slate-300">
        <p>
          <strong className="text-white">Data used:</strong> the app stores
          account information, group membership, plans, availability votes,
          optional approximate area contributions, selected venues, optional UPI
          payment handles, expenses and manual settlement records in its
          configured database.
        </p>
        <p>
          <strong className="text-white">Who can see what:</strong> joined plan
          members can see plan members, their votes and plan expenses; invite
          links allow a limited plan preview. If you choose to share approximate
          area, the app rounds it before storage and shows only a group midpoint
          when at least two people opt in. The midpoint is not anonymous; others
          may infer approximate areas from it, particularly in small groups.
          Avoid sharing sensitive home or work locations. An entered UPI handle
          is visible to joined plan members.
        </p>
        <p>
          <strong className="text-white">External services:</strong> place
          search and maps can call Google Maps Platform or
          OpenStreetMap/Nominatim; forecast requests call Open-Meteo. Opening
          Google Maps or a UPI application leaves this website and follows the
          provider&apos;s own policies.
        </p>
        <p>
          <strong className="text-white">Payments:</strong> this website does
          not process funds, fetch banking statements or independently verify
          UPI transfers. Payment status is based on user confirmation.
        </p>
        <p>
          <strong className="text-white">Account and data retention:</strong>{" "}
          the deployment owner must document contact details, retention periods,
          lawful basis, deletion mechanisms, and applicable rights before
          production use. Do not use this draft as a substitute for legal
          review.
        </p>
      </article>
    </FriendShell>
  );
}

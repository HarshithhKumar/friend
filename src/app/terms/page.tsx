import { FriendShell, FriendTitle } from "@/components/friend-ui";
export default function Terms() {
  return (
    <FriendShell>
      <FriendTitle
        eyebrow="Terms"
        title="Terms of use — draft"
        description="Review with the application owner and an appropriate legal professional before public deployment."
      />
      <article className="friend-card mx-auto max-w-3xl space-y-5 p-7 text-sm leading-7 text-slate-300">
        <p>
          <strong className="text-white">Service:</strong> pullup provides
          coordination tools to plan group outings, vote on availability, share
          venues and record cost-sharing arrangements.
        </p>
        <p>
          <strong className="text-white">Your responsibility:</strong> verify
          event details, book venues directly, use the app lawfully, and share
          invitation links and payment handles responsibly. Do not use the app
          to harass, impersonate or expose another person.
        </p>
        <p>
          <strong className="text-white">
            Not a venue booking or payment provider:
          </strong>{" "}
          venue availability, venue prices, external maps, weather forecasts and
          financial transfers are not guaranteed by this website. A manual
          settlement acknowledgment is not proof of a completed bank
          transaction.
        </p>
        <p>
          <strong className="text-white">Availability:</strong> the software is
          provided as a project demonstration until production testing,
          monitoring and support processes are complete. Terms, ownership
          details, eligibility, complaints and jurisdiction must be finalized by
          the operator before live release.
        </p>
      </article>
    </FriendShell>
  );
}

import Link from "next/link";
import { FriendShell } from "@/components/friend-ui";

export default function NotFound() {
  return (
    <FriendShell className="flex items-center justify-center">
      <section className="friend-card max-w-lg p-8 text-center sm:p-10">
        <p className="friend-eyebrow">404 · Lost in the feed</p>
        <h1 className="mt-3 text-3xl font-bold text-white">
          Bro entered the backrooms.
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          This page isn’t here. Head home and find your way back to the plan.
        </p>
        <Link href="/" className="friend-btn friend-btn-primary mt-6">
          Back to pullup
        </Link>
      </section>
    </FriendShell>
  );
}

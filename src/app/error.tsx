"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FriendShell } from "@/components/friend-ui";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <FriendShell className="flex items-center justify-center">
      <section className="friend-card max-w-lg p-8 text-center sm:p-10">
        <p className="friend-eyebrow">Something went sideways</p>
        <h1 className="mt-3 text-3xl font-bold text-white">
          We&apos;re cooked. Temporarily.
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          An unexpected error interrupted this page. Try again, or head back to
          your plans.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="friend-btn friend-btn-primary"
            onClick={() => reset()}
          >
            Try again
          </button>
          <Link href="/plans" className="friend-btn friend-btn-secondary">
            My plans
          </Link>
        </div>
      </section>
    </FriendShell>
  );
}

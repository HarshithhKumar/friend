"use client";

import Link from "next/link";

export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <section className="v34-recovery">
      <h1>Well, that was unexpected.</h1>
      <p role="alert">This page couldn&apos;t load. Try again or return to your plans.</p>
      <div>
        <button type="button" className="v3-action" onClick={retry}>Try again</button>
        <Link href="/plans" className="friend-btn friend-btn-secondary">Your plans</Link>
      </div>
    </section>
  );
}

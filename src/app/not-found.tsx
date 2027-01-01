import Link from "next/link";

export default function NotFound() {
  return (
    <section className="v34-recovery">
      <p>404 · Page not found</p>
      <h1>This plan never left the chat.</h1>
      <p>The page may have moved or the link is incorrect.</p>
      <div>
        <Link href="/" className="v3-action">Back to home</Link>
        <Link href="/plans" className="friend-btn friend-btn-secondary">Your plans</Link>
      </div>
    </section>
  );
}

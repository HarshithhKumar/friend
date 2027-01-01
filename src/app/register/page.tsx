import { redirect } from "next/navigation";
import Link from "next/link";
import { RegisterForm } from "@/components/register-form";
import { requireActiveUser } from "@/lib/api";
import { safeNextPath } from "@/lib/utils";
import { PullUpLogo } from "@/components/pullup-logo";
import Image from "next/image";

type RegisterPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const next = safeNextPath(params.next, "/plans");
  if (await requireActiveUser()) redirect("/plans");

  return (
    <div className="pullup-auth">
      <section className="pullup-auth-form">
        <p className="pullup-section-index">Create account</p>
        <h1>Join the circle.</h1>
        <p>Make plans with friends, share calendars and split group costs.</p>
        <div className="auth-card">
          <RegisterForm next={next} />
          <p className="mt-5 text-center text-xs">
            By creating an account you agree to our <a href="/terms" className="underline">Terms</a> and <a href="/privacy" className="underline">Privacy Policy</a>.
          </p>
        </div>
        <Link href="/" className="friend-btn friend-btn-secondary mt-5 w-fit">← Back to landing</Link>
      </section>
      <section className="pullup-auth-editorial">
        <PullUpLogo size={44} />
        <p className="pullup-section-index" style={{ color: "#d6f654", marginTop: 38 }}>THE OFFLINE CLUB</p>
        <h2>Good plans.<br />Better company.</h2>
        <div className="pullup-auth-editorial-image">
          <Image src="/pullup-ui-v2/dinner-with-friends.webp" alt="Friends sharing a meal" fill sizes="(max-width: 767px) 90vw, 48vw" />
        </div>
      </section>
    </div>
  );
}

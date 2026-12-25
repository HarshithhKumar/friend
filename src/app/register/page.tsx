import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/register-form";
import { PageShell, SectionHeading } from "@/components/ui";
import { requireActiveUser } from "@/lib/api";
import { safeNextPath } from "@/lib/utils";
import { PullUpLogo } from "@/components/pullup-logo";

type RegisterPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const next = safeNextPath(params.next, "/plans");
  if (await requireActiveUser()) redirect("/plans");

  return (
    <PageShell className="max-w-lg">
      <div className="mb-5 flex items-center gap-3">
        <PullUpLogo size={44} />
        <span className="text-xl font-bold tracking-tight text-slate-900">
          pullup
        </span>
      </div>
      <SectionHeading
        eyebrow="Join pullup"
        title="Create your account"
        description="Make plans with friends, share calendars and split group costs."
      />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <RegisterForm next={next} />
        <p className="mt-5 text-center text-xs text-slate-500">
          By creating an account you agree to our{" "}
          <a href="/terms" className="underline">Terms</a> and{" "}
          <a href="/privacy" className="underline">Privacy Policy</a>. Sports hosting may have additional age requirements.
        </p>
      </div>
    </PageShell>
  );
}

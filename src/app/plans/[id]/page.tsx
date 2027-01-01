import { FriendPlanDetail } from "@/components/friend-plan-detail";

export default async function PlanPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string | string[]; invite?: string | string[] }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const tab = query.tab === "money" || query.tab === "place" || query.tab === "checklist" ? query.tab : "time";
  const invite = typeof query.invite === "string" ? query.invite : "";
  return <FriendPlanDetail key={id + ":" + tab + ":" + invite} id={id} initialTab={tab} invite={invite}/>;
}

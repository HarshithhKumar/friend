import { FriendPlanDetail } from "@/components/friend-plan-detail";
export default async function PlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FriendPlanDetail id={id} />;
}

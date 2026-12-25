import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { jsonError } from "@/lib/friend-api";
export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  const data = await request.json().catch(() => ({}));
  // A transaction protects capacity under concurrent joins.
  try {
    const status = await prisma.$transaction(async (tx) => {
      const plan = await tx.friendPlan.findUnique({
        where: { id },
        include: { members: true },
      });
      if (!plan) return "NOT_FOUND";
      if (data.invite !== plan.inviteToken && plan.ownerId !== user.id)
        return "FORBIDDEN";
      if (plan.status === "CANCELLED") return "CANCELLED";
      const current = plan.members.find((m) => m.userId === user.id);
      if (current?.status === "JOINED") return "JOINED";
      const count = plan.members.filter((m) => m.status === "JOINED").length;
      const next = count >= plan.maxAttendees ? "WAITLISTED" : "JOINED";
      await tx.friendPlanMember.upsert({
        where: { planId_userId: { planId: id, userId: user.id } },
        update: { status: next },
        create: { planId: id, userId: user.id, status: next },
      });
      return next;
    });
    if (["NOT_FOUND", "FORBIDDEN", "CANCELLED"].includes(status))
      return jsonError(
        status === "FORBIDDEN"
          ? "Invitation required"
          : status === "CANCELLED"
            ? "Plan cancelled"
            : "Not found",
        status === "FORBIDDEN" ? 403 : 404,
      );
    return NextResponse.json({ status });
  } catch {
    return jsonError("Unable to join plan", 500);
  }
}
export async function DELETE(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  return prisma.$transaction(async (tx) => {
    const plan = await tx.friendPlan.findUnique({ where: { id } });
    if (!plan) return jsonError("Not found", 404);
    if (plan.ownerId === user.id)
      return jsonError("Organizer cannot leave their plan", 400);
    const membership = await tx.friendPlanMember.findUnique({
      where: { planId_userId: { planId: id, userId: user.id } },
    });
    if (!membership) return jsonError("Not a member", 404);
    const paid = await tx.friendExpense.count({
      where: {
        planId: id,
        OR: [{ payerId: user.id }, { shares: { some: { userId: user.id } } }],
      },
    });
    const settlements = await tx.friendSettlement.count({
      where: { planId: id, OR: [{ fromId: user.id }, { toId: user.id }] },
    });
    if (paid || settlements)
      return jsonError(
        "Expense history must stay linked to its participants. Leaving after expenses have been recorded is not supported.",
        409,
      );
    await tx.friendPlanVote.deleteMany({
      where: { userId: user.id, option: { planId: id } },
    });
    await tx.friendPlanMember.delete({
      where: { planId_userId: { planId: id, userId: user.id } },
    });
    if (membership.status === "JOINED") {
      const waiting = await tx.friendPlanMember.findFirst({
        where: { planId: id, status: "WAITLISTED" },
        orderBy: { joinedAt: "asc" },
      });
      if (waiting)
        await tx.friendPlanMember.update({
          where: { id: waiting.id },
          data: { status: "JOINED" },
        });
    }
    return NextResponse.json({ ok: true });
  });
}

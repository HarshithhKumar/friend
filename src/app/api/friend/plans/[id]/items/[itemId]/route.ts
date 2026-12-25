import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, planMembership } from "@/lib/friend-api";
export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string; itemId: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id, itemId } = await ctx.params;
  if (!(await planMembership(id, user.id)))
    return jsonError("Not a member", 403);
  const body = await request.json().catch(() => ({}));
  const item = await prisma.friendPlanItem.findFirst({
    where: { id: itemId, planId: id },
  });
  if (!item) return jsonError("Item not found", 404);
  if (body.action === "claim") {
    if (item.claimedById && item.claimedById !== user.id)
      return jsonError("Already claimed", 409);
    await prisma.friendPlanItem.update({
      where: { id: itemId },
      data: { claimedById: item.claimedById ? null : user.id },
    });
  } else if (body.action === "toggle") {
    await prisma.friendPlanItem.update({
      where: { id: itemId },
      data: { done: !item.done },
    });
  } else return jsonError("Unknown action");
  return NextResponse.json({ ok: true });
}
export async function DELETE(
  _request: Request,
  ctx: { params: Promise<{ id: string; itemId: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id, itemId } = await ctx.params;
  const item = await prisma.friendPlanItem.findFirst({
    where: { id: itemId, planId: id },
    include: { plan: { select: { ownerId: true } } },
  });
  if (!item) return jsonError("Not found", 404);
  if (item.creatorId !== user.id && item.plan.ownerId !== user.id)
    return jsonError("Not allowed", 403);
  await prisma.friendPlanItem.delete({ where: { id: itemId } });
  return NextResponse.json({ ok: true });
}

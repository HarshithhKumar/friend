import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { jsonError, planMembership } from "@/lib/friend-api";
const input = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  if (!(await planMembership(id, user.id)))
    return jsonError("Join the plan first", 403);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid location");
  // Deliberately quantize to ~1 km before storage. Do not reveal individual locations to other members.
  await prisma.friendPlanMember.update({
    where: { planId_userId: { planId: id, userId: user.id } },
    data: {
      meetingLat: Math.round(parsed.data.latitude * 100) / 100,
      meetingLng: Math.round(parsed.data.longitude * 100) / 100,
    },
  });
  return NextResponse.json({ ok: true });
}
export async function DELETE(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  if (!(await planMembership(id, user.id)))
    return jsonError("Not a member", 403);
  await prisma.friendPlanMember.update({
    where: { planId_userId: { planId: id, userId: user.id } },
    data: { meetingLat: null, meetingLng: null },
  });
  return NextResponse.json({ ok: true });
}

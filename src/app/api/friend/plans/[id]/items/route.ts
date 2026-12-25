import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, planMembership } from "@/lib/friend-api";
export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  if (!(await planMembership(id, user.id)))
    return jsonError("Join this plan first", 403);
  const d = z
    .object({ label: z.string().trim().min(2).max(140) })
    .safeParse(await request.json().catch(() => null));
  if (!d.success) return jsonError("Invalid item");
  const item = await prisma.friendPlanItem.create({
    data: { planId: id, creatorId: user.id, label: d.data.label },
  });
  return NextResponse.json({ id: item.id }, { status: 201 });
}

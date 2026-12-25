import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/friend-api";
export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  const body = await request.json().catch(() => ({}));
  const group = await prisma.friendGroup.findUnique({ where: { id } });
  if (!group || group.inviteToken !== body.invite)
    return jsonError("Invalid group invitation", 403);
  await prisma.friendGroupMember.upsert({
    where: { groupId_userId: { groupId: id, userId: user.id } },
    create: { groupId: id, userId: user.id },
    update: {},
  });
  return NextResponse.json({ ok: true });
}

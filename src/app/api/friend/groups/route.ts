import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, token } from "@/lib/friend-api";
export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const groups = await prisma.friendGroup.findMany({
    where: { members: { some: { userId: user.id } } },
    include: {
      members: { include: { user: { select: { id: true, name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ groups });
}
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const input = z
    .object({
      name: z.string().trim().min(3).max(80),
      description: z.string().max(300).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError("Invalid group");
  const group = await prisma.friendGroup.create({
    data: {
      ...input.data,
      ownerId: user.id,
      inviteToken: token(),
      members: { create: { userId: user.id } },
    },
  });
  return NextResponse.json({ groupId: group.id }, { status: 201 });
}

import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
export const token = () => randomBytes(18).toString("base64url");
export const jsonError = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });
export async function sessionOrError() {
  const user = await getSessionUser();
  return user;
}
export async function planMembership(planId: string, userId: string) {
  const member = await prisma.friendPlanMember.findUnique({
    where: { planId_userId: { planId, userId } },
  });
  return member?.status === "JOINED" ? member : null;
}
export async function loadPlan(planId: string) {
  return prisma.friendPlan.findUnique({
    where: { id: planId },
    include: {
      owner: { select: { id: true, name: true } },
      members: {
        include: {
          user: {
            select: { id: true, name: true, avatarUrl: true, upiId: true },
          },
        },
        orderBy: { joinedAt: "asc" },
      },
      options: { include: { votes: true }, orderBy: { startsAt: "asc" } },
      expenses: {
        include: { payer: { select: { id: true, name: true } }, shares: true },
        orderBy: { createdAt: "desc" },
      },
      settlements: { orderBy: { createdAt: "desc" } },
    },
  });
}
export function isMember(
  plan: { members: { userId: string; status: string }[] },
  userId: string,
) {
  return plan.members.some((m) => m.userId === userId && m.status === "JOINED");
}

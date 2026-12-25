import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { equalSplit } from "@/lib/friend-math";
import { jsonError, planMembership } from "@/lib/friend-api";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/rate-limit";
const schema = z.object({
  title: z.string().trim().min(2).max(120),
  amountPaise: z.number().int().min(1).max(100000000),
  payerId: z.string(),
  split: z.enum(["EQUAL", "CUSTOM"]).default("EQUAL"),
  memberIds: z.array(z.string()).min(1).max(100),
  shares: z
    .array(
      z.object({ userId: z.string(), amountPaise: z.number().int().min(0) }),
    )
    .optional(),
});
export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const limit = rateLimit(
    clientKey(request, "friend_expense"),
    40,
    60 * 60 * 1000,
  );
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  if (!(await planMembership(id, user.id)))
    return jsonError("Not a plan member", 403);
  const data = schema.safeParse(await request.json().catch(() => null));
  if (!data.success)
    return jsonError(data.error.issues[0]?.message || "Invalid expense");
  const d = data.data;
  const members = await prisma.friendPlanMember.findMany({
    where: { planId: id, status: "JOINED" },
    select: { userId: true },
  });
  const valid = new Set(members.map((m) => m.userId));
  if (
    !valid.has(d.payerId) ||
    d.memberIds.some((v) => !valid.has(v)) ||
    new Set(d.memberIds).size !== d.memberIds.length
  )
    return jsonError("Select valid participants");
  if (user.id !== d.payerId) {
    const plan = await prisma.friendPlan.findUnique({
      where: { id },
      select: { ownerId: true },
    });
    if (plan?.ownerId !== user.id)
      return jsonError(
        "Only the payer or organizer can record this expense",
        403,
      );
  }
  const shares =
    d.split === "EQUAL" ? equalSplit(d.amountPaise, d.memberIds) : d.shares;
  if (
    !shares ||
    new Set(shares.map((s) => s.userId)).size !== shares.length ||
    shares.length !== d.memberIds.length ||
    shares.some((s) => !d.memberIds.includes(s.userId)) ||
    shares.reduce((a, s) => a + s.amountPaise, 0) !== d.amountPaise
  )
    return jsonError("Shares must sum exactly to the expense");
  const expense = await prisma.friendExpense.create({
    data: {
      planId: id,
      payerId: d.payerId,
      title: d.title,
      amountPaise: d.amountPaise,
      shares: { create: shares },
    },
  });
  return NextResponse.json({ expenseId: expense.id }, { status: 201 });
}

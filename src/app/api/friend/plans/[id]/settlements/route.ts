import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, planMembership } from "@/lib/friend-api";
import { calculateLedger } from "@/lib/friend-math";
const schema = z.object({
  toId: z.string(),
  amountPaise: z.number().int().min(1).max(100000000),
  reference: z.string().max(100).optional(),
});
export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  if (!(await planMembership(id, user.id)))
    return jsonError("Not a plan member", 403);
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError("Invalid settlement");
  const { toId, amountPaise, reference } = input.data;
  if (toId === user.id || !(await planMembership(id, toId)))
    return jsonError("Choose a valid recipient");
  const [members, expenses, settlements] = await Promise.all([
    prisma.friendPlanMember.findMany({
      where: { planId: id, status: "JOINED" },
      select: { userId: true },
    }),
    prisma.friendExpense.findMany({
      where: { planId: id },
      include: { shares: true },
    }),
    prisma.friendSettlement.findMany({ where: { planId: id } }),
  ]);
  const ledger = calculateLedger(members, expenses, settlements);
  const existingPending = settlements
    .filter(
      (s) => s.status === "PENDING" && s.fromId === user.id && s.toId === toId,
    )
    .reduce((a, s) => a + s.amountPaise, 0);
  const proposed = ledger.transfers.find(
    (s) => s.fromId === user.id && s.toId === toId,
  );
  if (!proposed || amountPaise > proposed.amountPaise - existingPending)
    return jsonError("Payment exceeds your unsettled balance", 409);
  const settlement = await prisma.friendSettlement.create({
    data: {
      planId: id,
      fromId: user.id,
      toId,
      amountPaise,
      reference,
      status: "PENDING",
    },
  });
  return NextResponse.json({ settlementId: settlement.id }, { status: 201 });
}

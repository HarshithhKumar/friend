import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { jsonError } from "@/lib/friend-api";
export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string; settlementId: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id, settlementId } = await ctx.params;
  const body = await request.json().catch(() => ({}));
  if (!["CONFIRMED", "REJECTED"].includes(body.status))
    return jsonError("Invalid settlement status");
  const settlement = await prisma.friendSettlement.findFirst({
    where: { id: settlementId, planId: id },
  });
  if (!settlement) return jsonError("Not found", 404);
  if (settlement.toId !== user.id)
    return jsonError("Only the receiver can confirm payment", 403);
  if (settlement.status !== "PENDING")
    return jsonError("Already processed", 409);
  await prisma.friendSettlement.update({
    where: { id: settlement.id },
    data: {
      status: body.status,
      confirmedAt: body.status === "CONFIRMED" ? new Date() : null,
    },
  });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, planMembership } from "@/lib/friend-api";
const schema = z.object({
  votes: z
    .array(
      z.object({
        optionId: z.string(),
        choice: z.enum(["YES", "MAYBE", "NO"]),
      }),
    )
    .max(120),
});
export async function PUT(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  if (!(await planMembership(id, user.id)))
    return jsonError("Join the plan to vote", 403);
  const plan = await prisma.friendPlan.findUnique({
    where: { id },
    include: { options: { select: { id: true } } },
  });
  if (!plan || plan.status !== "POLLING")
    return jsonError("The poll is closed", 409);
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError("Invalid votes");
  const valid = new Set(plan.options.map((o) => o.id)),
    seen = new Set<string>();
  for (const vote of input.data.votes) {
    if (!valid.has(vote.optionId) || seen.has(vote.optionId))
      return jsonError("Duplicate or unknown time option");
    seen.add(vote.optionId);
  }
  await prisma.$transaction(async (tx) => {
    await tx.friendPlanVote.deleteMany({
      where: { userId: user.id, option: { planId: id } },
    });
    if (input.data.votes.length)
      await tx.friendPlanVote.createMany({
        data: input.data.votes.map((v) => ({ ...v, userId: user.id })),
      });
  });
  if (plan.autoConfirm) {
    const refreshed = await prisma.friendPlan.findUnique({
      where: { id },
      include: { options: { include: { votes: true } } },
    });
    if (refreshed?.status === "POLLING") {
      const counts = refreshed.options
        .map((o) => ({
          id: o.id,
          yes: new Set(
            o.votes.filter((v) => v.choice === "YES").map((v) => v.userId),
          ).size,
        }))
        .sort((a, b) => b.yes - a.yes);
      const voters = new Set(
        refreshed.options.flatMap((o) => o.votes.map((v) => v.userId)),
      );
      const joined = await prisma.friendPlanMember.findMany({
        where: { planId: id, status: "JOINED" },
        select: { userId: true },
      });
      if (
        counts[0] &&
        counts[0].yes >= plan.minAttendees &&
        joined.every((m) => voters.has(m.userId))
      ) {
        await prisma.friendPlan.updateMany({
          where: { id, status: "POLLING" },
          data: {
            status: "CONFIRMED",
            selectedOptionId: counts[0].id,
            confirmedAt: new Date(),
          },
        });
      }
    }
  }
  return NextResponse.json({ ok: true });
}

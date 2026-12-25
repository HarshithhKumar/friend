import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isMember, loadPlan, jsonError } from "@/lib/friend-api";
import { rankSlots } from "@/lib/friend-schedule";
import { calculateLedger } from "@/lib/friend-math";
export async function GET(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  const plan = await loadPlan(id);
  if (!plan) return jsonError("Plan not found", 404);
  const invite = new URL(request.url).searchParams.get("invite");
  if (!isMember(plan, user.id)) {
    if (
      invite !== plan.inviteToken &&
      !plan.members.some((m) => m.userId === user.id)
    )
      return jsonError("Private plan. Ask for an invite link.", 403);
    return NextResponse.json({
      preview: true,
      waitlisted: plan.members.some(
        (m) => m.userId === user.id && m.status === "WAITLISTED",
      ),
      plan: {
        id: plan.id,
        title: plan.title,
        kind: plan.kind,
        description: plan.description,
        owner: plan.owner,
        memberCount: plan.members.filter((m) => m.status === "JOINED").length,
        maxAttendees: plan.maxAttendees,
        status: plan.status,
      },
    });
  }
  const members = plan.members.filter((m) => m.status === "JOINED");
  const history = await prisma.friendPlan.findMany({
    where: {
      status: "CONFIRMED",
      members: {
        some: {
          userId: { in: members.map((m) => m.userId) },
          status: "JOINED",
        },
      },
    },
    select: {
      selectedOptionId: true,
      options: {
        select: { id: true, votes: { select: { userId: true, choice: true } } },
      },
    },
    take: 150,
  });
  const historyCounts: Record<string, number> = {};
  for (const past of history) {
    for (const v of past.options.find((o) => o.id === past.selectedOptionId)
      ?.votes || []) {
      if (v.choice === "YES")
        historyCounts[v.userId] = (historyCounts[v.userId] || 0) + 1;
    }
  }
  const rank = rankSlots(plan.options, members, historyCounts);
  const ledger = calculateLedger(
    plan.members.filter((m) => m.status === "JOINED"),
    plan.expenses,
    plan.settlements,
  );
  const shared = plan.members.filter(
    (m) =>
      m.status === "JOINED" && m.meetingLat != null && m.meetingLng != null,
  );
  const midpoint =
    shared.length >= 2
      ? {
          lat:
            Math.round(
              (shared.reduce((sum, m) => sum + (m.meetingLat ?? 0), 0) /
                shared.length) *
                1000,
            ) / 1000,
          lng:
            Math.round(
              (shared.reduce((sum, m) => sum + (m.meetingLng ?? 0), 0) /
                shared.length) *
                1000,
            ) / 1000,
          count: shared.length,
        }
      : null;
  const safeMembers = plan.members.map((m) => ({
    userId: m.userId,
    status: m.status,
    joinedAt: m.joinedAt,
    user: m.user,
  }));
  const safeSettlements = plan.settlements.map((s) => ({
    ...s,
    reference: s.fromId === user.id || s.toId === user.id ? s.reference : null,
  }));
  return NextResponse.json({
    plan: {
      ...plan,
      members: safeMembers,
      settlements: safeSettlements,
      options: rank,
      items: await prisma.friendPlanItem.findMany({
        where: { planId: id },
        orderBy: { createdAt: "asc" },
      }),
      inviteToken: plan.ownerId === user.id ? plan.inviteToken : undefined,
    },
    ledger,
    userId: user.id,
    midpoint,
  });
}
const update = z.object({
  action: z.enum([
    "confirm",
    "reopen",
    "cancel",
    "place",
    "backup",
    "backupTime",
  ]),
  optionId: z.string().optional(),
  placeName: z.string().trim().max(150).optional(),
  placeAddress: z.string().trim().max(300).optional(),
  placeId: z.string().max(160).optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  backupNote: z.string().max(300).optional(),
});
export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const { id } = await ctx.params;
  const plan = await loadPlan(id);
  if (!plan) return jsonError("Not found", 404);
  if (user.id !== plan.ownerId)
    return jsonError("Only the organizer can do that", 403);
  const parsed = update.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid update");
  const data = parsed.data;
  if (data.action === "confirm") {
    if (plan.status === "CANCELLED")
      return jsonError("Cancelled plans cannot be confirmed");
    const option = plan.options.find((o) => o.id === data.optionId);
    if (!option) return jsonError("Select a valid date and time");
    const yes = new Set(
      option.votes.filter((v) => v.choice === "YES").map((v) => v.userId),
    );
    if (yes.size < plan.minAttendees)
      return jsonError("Not enough available members to confirm");
    await prisma.friendPlan.update({
      where: { id },
      data: {
        selectedOptionId: option.id,
        status: "CONFIRMED",
        confirmedAt: new Date(),
      },
    });
  } else if (data.action === "cancel")
    await prisma.friendPlan.update({
      where: { id },
      data: { status: "CANCELLED" },
    });
  else if (data.action === "reopen")
    await prisma.friendPlan.update({
      where: { id },
      data: { status: "POLLING", confirmedAt: null, selectedOptionId: null },
    });
  else if (data.action === "backupTime") {
    const option = plan.options.find((v) => v.id === data.optionId);
    if (!option) return jsonError("Invalid fallback time");
    await prisma.friendPlan.update({
      where: { id },
      data: { backupOptionId: option.id },
    });
  } else if (data.action === "backup")
    await prisma.friendPlan.update({
      where: { id },
      data: { backupNote: data.backupNote || null },
    });
  else if (data.action === "place") {
    if (!data.placeName) return jsonError("Choose a location name");
    if ((data.latitude == null) !== (data.longitude == null))
      return jsonError("Latitude and longitude must be provided together");
    await prisma.friendPlan.update({
      where: { id },
      data: {
        placeName: data.placeName,
        placeAddress: data.placeAddress,
        placeId: data.placeId,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
      },
    });
  }
  return NextResponse.json({ ok: true });
}

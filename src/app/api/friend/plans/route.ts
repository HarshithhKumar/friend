import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { candidateTimes } from "@/lib/friend-schedule";
import { jsonError, token } from "@/lib/friend-api";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/rate-limit";
const schema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().max(1000).optional(),
  kind: z.enum(["HANGOUT", "SPORTS", "TRIP", "OTHER"]).default("HANGOUT"),
  startWindow: z.string().datetime({ offset: true }),
  endWindow: z.string().datetime({ offset: true }),
  durationMinutes: z.number().int().min(30).max(480).default(120),
  slotMinutes: z.number().int().min(30).max(240).default(60),
  dailyStartMinute: z.number().int().min(0).max(1380).default(960),
  dailyEndMinute: z.number().int().min(60).max(1440).default(1380),
  timeZone: z.string().min(3).max(80).default("Asia/Kolkata"),
  minAttendees: z.number().int().min(1).max(100).default(2),
  maxAttendees: z.number().int().min(1).max(100).default(20),
  groupId: z.string().optional(),
  budgetPaise: z.number().int().min(0).max(100000000).optional(),
  backupNote: z.string().max(300).optional(),
  autoConfirm: z.boolean().default(false),
});
export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const plans = await prisma.friendPlan.findMany({
    where: { members: { some: { userId: user.id } } },
    include: {
      owner: { select: { id: true, name: true } },
      members: { select: { status: true } },
      options: {
        select: {
          id: true,
          startsAt: true,
          votes: { select: { choice: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({
    plans: plans.map(({ inviteToken, ...plan }) => ({
      ...plan,
      memberCount: plan.members.filter((m) => m.status === "JOINED").length,
      inviteToken: plan.ownerId === user.id ? inviteToken : undefined,
    })),
  });
}
export async function POST(request: Request) {
  const limit = rateLimit(
    clientKey(request, "friend_create_plan"),
    12,
    60 * 60 * 1000,
  );
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success)
    return jsonError(result.error.issues[0]?.message || "Invalid plan");
  const data = result.data;
  const start = new Date(data.startWindow),
    end = new Date(data.endWindow);
  if (
    start.getTime() < Date.now() - 3600000 ||
    end <= start ||
    end.getTime() - start.getTime() > 14 * 86400000
  )
    return jsonError("Choose a future window of no more than 14 days");
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: data.timeZone });
  } catch {
    return jsonError("Invalid timezone");
  }
  if (
    data.dailyStartMinute >= data.dailyEndMinute ||
    data.dailyEndMinute - data.dailyStartMinute < data.durationMinutes
  )
    return jsonError("Daily hours must accommodate the full meetup duration");
  if (data.minAttendees > data.maxAttendees)
    return jsonError("Minimum attendance cannot exceed capacity");
  const slots = candidateTimes(
    start,
    end,
    data.durationMinutes,
    data.slotMinutes,
    121,
    {
      dailyStartMinute: data.dailyStartMinute,
      dailyEndMinute: data.dailyEndMinute,
      timeZone: data.timeZone,
    },
  );
  if (!slots.length || slots.length > 120)
    return jsonError(
      "Choose a smaller poll window (maximum 120 candidate slots)",
    );
  let groupUsers: string[] = [];
  if (data.groupId) {
    const member = await prisma.friendGroupMember.findUnique({
      where: { groupId_userId: { groupId: data.groupId, userId: user.id } },
    });
    if (!member) return jsonError("Not a group member", 403);
    groupUsers = (
      await prisma.friendGroupMember.findMany({
        where: { groupId: data.groupId },
        select: { userId: true },
        orderBy: { joinedAt: "asc" },
      })
    )
      .map((v) => v.userId)
      .filter((id) => id !== user.id);
  }
  const plan = await prisma.friendPlan.create({
    data: {
      title: data.title,
      description: data.description,
      kind: data.kind,
      startWindow: start,
      endWindow: end,
      durationMinutes: data.durationMinutes,
      slotMinutes: data.slotMinutes,
      dailyStartMinute: data.dailyStartMinute,
      dailyEndMinute: data.dailyEndMinute,
      timeZone: data.timeZone,
      minAttendees: data.minAttendees,
      maxAttendees: data.maxAttendees,
      groupId: data.groupId,
      budgetPaise: data.budgetPaise,
      backupNote: data.backupNote,
      autoConfirm: data.autoConfirm,
      ownerId: user.id,
      inviteToken: token(),
      members: {
        create: [
          { userId: user.id },
          ...groupUsers.map((memberId, i) => ({
            userId: memberId,
            status: i + 1 >= data.maxAttendees ? "WAITLISTED" : "JOINED",
          })),
        ],
      },
      options: { create: slots },
    },
  });
  return NextResponse.json({ planId: plan.id }, { status: 201 });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/friend-api";
const item = z
  .object({
    weekday: z.number().int().min(0).max(6),
    startMinute: z.number().int().min(0).max(1439),
    endMinute: z.number().int().min(1).max(1440),
  })
  .refine((v) => v.endMinute > v.startMinute);
export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  return NextResponse.json({
    blocks: await prisma.friendWeeklyAvailability.findMany({
      where: { userId: user.id },
      orderBy: [{ weekday: "asc" }, { startMinute: "asc" }],
    }),
  });
}
export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const input = z
    .object({ blocks: z.array(item).max(35) })
    .safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError("Invalid weekly schedule");
  const keys = input.data.blocks.map(
    (v) => `${v.weekday}-${v.startMinute}-${v.endMinute}`,
  );
  if (new Set(keys).size !== keys.length)
    return jsonError("Duplicate time blocks");
  await prisma.$transaction(async (tx) => {
    await tx.friendWeeklyAvailability.deleteMany({
      where: { userId: user.id },
    });
    if (input.data.blocks.length)
      await tx.friendWeeklyAvailability.createMany({
        data: input.data.blocks.map((v) => ({ ...v, userId: user.id })),
      });
  });
  return NextResponse.json({ ok: true });
}

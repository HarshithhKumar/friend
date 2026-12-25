import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/friend-api";
export async function GET() {
  const me = await getSessionUser();
  if (!me) return jsonError("Sign in first", 401);
  const user = await prisma.user.findUnique({
    where: { id: me.id },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      city: true,
      location: true,
      upiId: true,
      avatarUrl: true,
    },
  });
  return NextResponse.json({ user });
}
export async function PATCH(request: Request) {
  const me = await getSessionUser();
  if (!me) return jsonError("Sign in first", 401);
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(80),
      bio: z.string().trim().max(350),
      city: z.string().trim().max(80),
      location: z.string().trim().max(180),
      upiId: z.union([
        z.literal(""),
        z
          .string()
          .trim()
          .regex(/^[A-Za-z0-9._+-]{2,120}@[A-Za-z0-9.-]{2,80}$/),
      ]),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return jsonError(parsed.error.issues[0]?.message || "Invalid profile");
  const d = parsed.data;
  await prisma.user.update({
    where: { id: me.id },
    data: {
      name: d.name,
      bio: d.bio || null,
      city: d.city || null,
      location: d.location || null,
      upiId: d.upiId || null,
    },
  });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/friend-api";
export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { upiId: true },
  });
  return NextResponse.json({ upiId: profile?.upiId || "" });
}
export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Sign in first", 401);
  const data = z
    .object({
      upiId: z.union([
        z.literal(""),
        z
          .string()
          .trim()
          .regex(/^[A-Za-z0-9._+-]{2,120}@[A-Za-z0-9.-]{2,80}$/),
      ]),
    })
    .safeParse(await request.json().catch(() => null));
  if (!data.success) return jsonError("Enter a valid UPI ID or leave blank");
  await prisma.user.update({
    where: { id: user.id },
    data: { upiId: data.data.upiId || null },
  });
  return NextResponse.json({ ok: true });
}

/** Safe additive local-only demo seed; never run against production. */
import path from "node:path";
import { config } from "dotenv";
import { hash } from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { candidateTimes } from "../src/lib/friend-schedule";
config();
const databaseUrl = process.env.DATABASE_URL || "file:./dev.db";
if (process.env.NODE_ENV === "production" || !databaseUrl.startsWith("file:")) {
  throw new Error(
    "Refusing to seed anything except a local SQLite development database.",
  );
}
const localFile = databaseUrl.replace(/^file:/, "");
const url =
  "file:" +
  (path.isAbsolute(localFile)
    ? localFile
    : path.join(process.cwd(), localFile));
const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
async function main() {
  const passwordHash = await hash("DemoPass123!", 10);
  const examples = [
    ["Aarav", "aarav@friend.demo"],
    ["Diya", "diya@friend.demo"],
    ["Kiran", "kiran@friend.demo"],
  ];
  const users = [];
  for (const [name, email] of examples) {
    users.push(
      await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          name,
          email,
          passwordHash,
          city: "Hyderabad",
          location: "Gachibowli, Hyderabad",
        },
      }),
    );
  }
  const existing = await prisma.friendGroup.findUnique({
    where: { inviteToken: "friend-local-demo-invite" },
  });
  const group =
    existing ||
    (await prisma.friendGroup.create({
      data: {
        name: "Weekend crew",
        description: "Badminton, food and weekend plans",
        ownerId: users[0].id,
        inviteToken: "friend-local-demo-invite",
      },
    }));
  for (const user of users) {
    await prisma.friendGroupMember.upsert({
      where: { groupId_userId: { groupId: group.id, userId: user.id } },
      update: {},
      create: { groupId: group.id, userId: user.id },
    });
  }
  let plan = await prisma.friendPlan.findUnique({
    where: { inviteToken: "friend-local-demo-plan" },
  });
  if (!plan) {
    const begin = new Date(Date.now() + 2 * 86400000);
    const end = new Date(begin.getTime() + 4 * 86400000);
    const slots = candidateTimes(begin, end, 120, 60, 120, {
      dailyStartMinute: 16 * 60,
      dailyEndMinute: 22 * 60,
      timeZone: "Asia/Kolkata",
    });
    plan = await prisma.friendPlan.create({
      data: {
        title: "Evening badminton with the gang",
        description:
          "Pick the best evening, find a court and split the booking fee.",
        kind: "SPORTS",
        ownerId: users[0].id,
        groupId: group.id,
        inviteToken: "friend-local-demo-plan",
        status: "POLLING",
        startWindow: begin,
        endWindow: end,
        dailyStartMinute: 960,
        dailyEndMinute: 1320,
        timeZone: "Asia/Kolkata",
        durationMinutes: 120,
        slotMinutes: 60,
        minAttendees: 2,
        maxAttendees: 10,
        autoConfirm: false,
        budgetPaise: 200000,
        backupNote: "Indoor court if rain is likely",
        members: { create: users.map((user) => ({ userId: user.id })) },
        options: { create: slots },
      },
    });
    const options = await prisma.friendPlanOption.findMany({
      where: { planId: plan.id },
      orderBy: { startsAt: "asc" },
      take: 3,
    });
    for (const [i, option] of options.entries()) {
      for (const [j, user] of users.entries()) {
        await prisma.friendPlanVote.create({
          data: {
            optionId: option.id,
            userId: user.id,
            choice: i === 0 && j === 2 ? "MAYBE" : "YES",
          },
        });
      }
    }
    await prisma.friendExpense.create({
      data: {
        planId: plan.id,
        payerId: users[0].id,
        title: "Court advance",
        amountPaise: 90000,
        shares: {
          create: users.map((user) => ({
            userId: user.id,
            amountPaise: 30000,
          })),
        },
      },
    });
    await prisma.friendExpense.create({
      data: {
        planId: plan.id,
        payerId: users[1].id,
        title: "Shuttlecocks and water",
        amountPaise: 30000,
        shares: {
          create: users.map((user) => ({
            userId: user.id,
            amountPaise: 10000,
          })),
        },
      },
    });
    await prisma.friendPlanItem.createMany({
      data: [
        {
          planId: plan.id,
          creatorId: users[0].id,
          label: "Bring badminton rackets",
        },
        {
          planId: plan.id,
          creatorId: users[0].id,
          label: "Book an indoor court",
        },
      ],
    });
  }
  console.log("Friend demo ready:", { groupId: group.id, planId: plan.id });
  console.log(
    "Demo users (LOCAL ONLY):",
    examples.map(([, email]) => email).join(", "),
  );
  console.log("Demo password (LOCAL ONLY): DemoPass123!");
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

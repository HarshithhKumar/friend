import test from "node:test";
import assert from "node:assert/strict";
import { equalSplit, calculateLedger } from "../src/lib/friend-math";
import {
  rankSlots,
  candidateTimes,
  weeklyMatches,
} from "../src/lib/friend-schedule";

test("equal shares retain every paise", () => {
  const s = equalSplit(100, ["a", "b", "c"]);
  assert.deepEqual(
    s.map((x) => x.amountPaise),
    [34, 33, 33],
  );
  assert.equal(
    s.reduce((a, v) => a + v.amountPaise, 0),
    100,
  );
});
test("no duplicate participants in an equal split", () =>
  assert.throws(() => equalSplit(100, ["a", "a"])));
test("ledger settles net debt with one transfer", () => {
  const ledger = calculateLedger(
    [{ userId: "a" }, { userId: "b" }, { userId: "c" }],
    [
      {
        payerId: "a",
        amountPaise: 120000,
        shares: equalSplit(120000, ["a", "b", "c"]),
      },
    ],
    [],
  );
  assert.equal(ledger.totalSpentPaise, 120000);
  assert.equal(ledger.balances.a, 80000);
  assert.equal(ledger.balances.b, -40000);
  assert.equal(ledger.balances.c, -40000);
  assert.equal(
    ledger.transfers.reduce((s, v) => s + v.amountPaise, 0),
    80000,
  );
});
test("confirmed settlements reduce debt, pending do not", () => {
  const expenses = [
    { payerId: "a", amountPaise: 20000, shares: equalSplit(20000, ["a", "b"]) },
  ];
  const members = [{ userId: "a" }, { userId: "b" }];
  const before = calculateLedger(members, expenses, [
    { fromId: "b", toId: "a", amountPaise: 10000, status: "PENDING" },
  ]);
  const after = calculateLedger(members, expenses, [
    { fromId: "b", toId: "a", amountPaise: 10000, status: "CONFIRMED" },
  ]);
  assert.equal(before.balances.b, -10000);
  assert.equal(after.balances.b, 0);
});
test("custom amount mismatch is rejected by ledger validation", () =>
  assert.throws(() =>
    calculateLedger(
      [{ userId: "a" }],
      [
        {
          payerId: "a",
          amountPaise: 500,
          shares: [{ userId: "a", amountPaise: 499 }],
        },
      ],
      [],
    ),
  ));
test("fairness breaks equal-attendance ties in favor of fewer past confirmations", () => {
  const v = rankSlots(
    [
      {
        id: "previous",
        startsAt: "2027-02-01T15:00:00Z",
        votes: [{ userId: "a", choice: "YES" }],
      },
      {
        id: "new",
        startsAt: "2027-02-01T16:00:00Z",
        votes: [{ userId: "b", choice: "YES" }],
      },
    ],
    [{ userId: "a" }, { userId: "b" }],
    { a: 10, b: 0 },
  );
  assert.equal(v[0].id, "new");
});
test("time slots respect chosen daily window and fixed duration", () => {
  const v = candidateTimes(
    new Date("2027-02-10T00:00:00Z"),
    new Date("2027-02-12T00:00:00Z"),
    120,
    60,
    120,
    { dailyStartMinute: 1080, dailyEndMinute: 1320, timeZone: "Asia/Kolkata" },
  );
  assert.ok(v.length >= 4);
  for (const slot of v) {
    assert.equal(
      (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60000,
      120,
    );
    const local = new Date(slot.startsAt.getTime() + 330 * 60000);
    assert.ok(local.getUTCHours() >= 18 && local.getUTCHours() <= 20);
  }
});
test("weekly availability recognizes browser timezone hours", () => {
  const t = new Date("2027-01-04T13:00:00.000Z");
  assert.equal(
    weeklyMatches(t, 60, [{ weekday: 1, startMinute: 1080, endMinute: 1200 }]),
    true,
  );
  assert.equal(
    weeklyMatches(t, 180, [{ weekday: 1, startMinute: 1080, endMinute: 1200 }]),
    false,
  );
});
test("empty votes and zero members remain rankable", () => {
  const slots = rankSlots(
    [{ id: "1", startsAt: "2027-01-01T00:00:00Z", votes: [] }],
    [],
  );
  assert.equal(slots[0].yes, 0);
  assert.equal(slots[0].notVoted, 0);
});
test("split conserves totals over many amounts", () => {
  for (let amt = 1; amt < 600; amt++) {
    for (let n = 1; n <= 11; n++)
      assert.equal(
        equalSplit(
          amt,
          Array.from({ length: n }, (_, i) => String(i)),
        ).reduce((a, s) => a + s.amountPaise, 0),
        amt,
      );
  }
});

test("individual totals include confirmed transfers only", () => {
  const ledger = calculateLedger(
    [{ userId: "a" }, { userId: "b" }],
    [
      {
        payerId: "a",
        amountPaise: 20000,
        shares: equalSplit(20000, ["a", "b"]),
      },
    ],
    [
      { fromId: "b", toId: "a", amountPaise: 5000, status: "CONFIRMED" },
      { fromId: "b", toId: "a", amountPaise: 5000, status: "PENDING" },
    ],
  );
  assert.deepEqual(ledger.memberTotals.a, {
    spentPaise: 20000,
    sharePaise: 10000,
    sentPaise: 0,
    receivedPaise: 5000,
  });
  assert.deepEqual(ledger.memberTotals.b, {
    spentPaise: 0,
    sharePaise: 10000,
    sentPaise: 5000,
    receivedPaise: 0,
  });
  assert.equal(ledger.balances.a, 5000);
});

/** Multi-account HTTP integration test. Use a disposable LOCAL database only. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const base = new URL(process.env.SMOKE_BASE_URL || "http://localhost:3000");
if (
  !["localhost", "127.0.0.1", "[::1]"].includes(base.hostname) ||
  base.protocol !== "http:"
) {
  throw new Error("Smoke tests are restricted to local HTTP servers.");
}
const suffix = randomUUID().slice(0, 8);
const password = "LocalSmokeTest931!";
let checks = 0;

class Client {
  cookie = "";
  async request(path, method = "GET", body, expected = 200) {
    const response = await fetch(new URL(path, base), {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(this.cookie ? { Cookie: this.cookie } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "manual",
    });
    const cookie = response.headers.get("set-cookie");
    if (cookie) this.cookie = cookie.split(";")[0];
    const content = response.headers
      .get("content-type")
      ?.includes("application/json")
      ? await response.json()
      : await response.text();
    assert.equal(
      response.status,
      expected,
      `${method} ${path}: ${JSON.stringify(content).slice(0, 300)}`,
    );
    checks++;
    return content;
  }
  async register(name) {
    const email = `friend-smoke-${name.toLowerCase()}-${suffix}@example.test`;
    return (
      await this.request("/api/auth/register", "POST", {
        name,
        email,
        password,
      })
    ).user.id;
  }
}

const guest = new Client(),
  a = new Client(),
  b = new Client(),
  c = new Client();
try {
  const health = await guest.request("/api/health");
  assert.equal(health.status, "ok");
  assert.equal(health.database, "sqlite", "Use a disposable local SQLite database.");
  const landing = await guest.request("/");
  assert.match(landing, /<h1>Make it out/);
  assert.match(landing, /Skip to content/);
  assert.match(landing, /court-crew\.webp/);
  const missing = await guest.request("/pullup-smoke-missing-" + suffix, "GET", undefined, 404);
  assert.match(missing, /Page not found/);
  await guest.request("/api/friend/me", "GET", undefined, 401);
  await guest.request("/api/friend/plans", "GET", undefined, 401);
  const [aid, bid, cid] = [
    await a.register("Aarav"),
    await b.register("Diya"),
    await c.register("Kiran"),
  ];
  const { groupId } = await a.request(
    "/api/friend/groups",
    "POST",
    { name: "Smoke weekend crew" },
    201,
  );
  const group = (await a.request("/api/friend/groups")).groups.find(
    (g) => g.id === groupId,
  );
  await b.request(
    `/api/friend/groups/${groupId}/join`,
    "POST",
    { invite: "wrong" },
    403,
  );
  await b.request(`/api/friend/groups/${groupId}/join`, "POST", {
    invite: group.inviteToken,
  });
  assert.equal((await b.request("/api/friend/groups")).groups[0].id, groupId);
  await b.request("/api/friend/availability", "PUT", {
    blocks: [{ weekday: 6, startMinute: 960, endMinute: 1200 }],
  });
  assert.equal((await b.request("/api/friend/availability")).blocks.length, 1);
  const start = new Date(Date.now() + 86400000),
    end = new Date(start.getTime() + 4 * 86400000);
  const { planId } = await a.request(
    "/api/friend/plans",
    "POST",
    {
      title: "Smoke badminton",
      kind: "SPORTS",
      startWindow: start.toISOString(),
      endWindow: end.toISOString(),
      durationMinutes: 60,
      dailyStartMinute: 960,
      dailyEndMinute: 1320,
      timeZone: "Asia/Kolkata",
      minAttendees: 2,
      maxAttendees: 2,
      autoConfirm: true,
      groupId,
    },
    201,
  );
  const path = `/api/friend/plans/${planId}`;
  let details = await a.request(path);
  const invite = details.plan.inviteToken;
  const optionId = details.plan.options[0].id;
  await guest.request(path, "GET", undefined, 401);
  await c.request(path, "GET", undefined, 403);
  assert.equal((await c.request(`${path}?invite=${invite}`)).preview, true);
  assert.equal(
    (await c.request(`${path}/join`, "POST", { invite })).status,
    "WAITLISTED",
  );
  await c.request(
    `${path}/votes`,
    "PUT",
    { votes: [{ optionId, choice: "YES" }] },
    403,
  );
  await a.request(`${path}/votes`, "PUT", {
    votes: [{ optionId, choice: "YES" }],
  });
  assert.equal((await a.request(path)).plan.status, "POLLING");
  await b.request(`${path}/votes`, "PUT", {
    votes: [{ optionId, choice: "YES" }],
  });
  assert.equal((await a.request(path)).plan.status, "CONFIRMED");
  await b.request(`${path}/join`, "DELETE");
  assert.equal(
    (await c.request(path)).plan.members.find((m) => m.userId === cid).status,
    "JOINED",
  );
  assert.equal(
    (await a.request(path)).plan.members.some((m) => m.userId === bid),
    false,
  );
  // Check that only an organizer can change the venue, and that the map fields persist.
  const place = {
    action: "place",
    placeName: "Local smoke venue",
    placeAddress: "Hyderabad",
    latitude: 17.44,
    longitude: 78.35,
  };
  await c.request(path, "PATCH", place, 403);
  await a.request(path, "PATCH", place);
  assert.equal((await a.request(path)).plan.placeName, place.placeName);
  await a.request(`${path}/area`, "POST", {
    latitude: 17.441,
    longitude: 78.351,
  });
  await c.request(`${path}/area`, "POST", {
    latitude: 17.491,
    longitude: 78.401,
  });
  details = await a.request(path);
  assert.equal(details.midpoint.count, 2);
  assert.ok(
    details.plan.members.every(
      (m) => !("meetingLat" in m) && !("meetingLng" in m),
    ),
  );
  await c.request(`${path}/area`, "DELETE");
  assert.equal((await a.request(path)).midpoint, null);
  // Exact money balances and receiver-only confirmation.
  await a.request(
    `${path}/expenses`,
    "POST",
    {
      title: "Court",
      amountPaise: 90000,
      payerId: aid,
      memberIds: [aid, cid],
      split: "EQUAL",
    },
    201,
  );
  await c.request(
    `${path}/expenses`,
    "POST",
    {
      title: "Water",
      amountPaise: 10000,
      payerId: cid,
      memberIds: [aid, cid],
      split: "CUSTOM",
      shares: [
        { userId: aid, amountPaise: 2000 },
        { userId: cid, amountPaise: 8000 },
      ],
    },
    201,
  );
  await c.request(
    `${path}/expenses`,
    "POST",
    {
      title: "Invalid",
      amountPaise: 100,
      payerId: cid,
      memberIds: [bid],
      split: "EQUAL",
    },
    400,
  );
  details = await a.request(path);
  assert.equal(details.ledger.totalSpentPaise, 100000);
  assert.equal(details.ledger.balances[aid], 43000);
  assert.equal(details.ledger.balances[cid], -43000);
  await a.request("/api/friend/me/upi", "PATCH", { upiId: "smoke@example" });
  const { settlementId } = await c.request(
    `${path}/settlements`,
    "POST",
    { toId: aid, amountPaise: 43000 },
    201,
  );
  assert.equal((await c.request(path)).ledger.balances[cid], -43000);
  await c.request(
    `${path}/settlements/${settlementId}`,
    "PATCH",
    { status: "CONFIRMED" },
    403,
  );
  await a.request(`${path}/settlements/${settlementId}`, "PATCH", {
    status: "CONFIRMED",
  });
  const settled = (await a.request(path)).ledger;
  assert.deepEqual(settled.transfers, []);
  assert.equal(settled.memberTotals[aid].spentPaise, 90000);
  assert.equal(settled.memberTotals[aid].receivedPaise, 43000);
  assert.equal(settled.memberTotals[cid].sentPaise, 43000);
  const { id: itemId } = await a.request(
    `${path}/items`,
    "POST",
    { label: "Bring shuttlecocks" },
    201,
  );
  await c.request(`${path}/items/${itemId}`, "PATCH", { action: "claim" });
  await a.request(`${path}/items/${itemId}`, "PATCH", { action: "claim" }, 409);
  await c.request(`${path}/items/${itemId}`, "PATCH", { action: "toggle" });
  assert.equal((await a.request(path)).plan.items[0].done, true);
  await a.request(`/plans/${planId}`);
  await a.request("/plans");
  await a.request("/groups");
  await a.request("/availability");
  await a.request("/account");
  console.log(
    `PASS: ${checks} HTTP checks plus application assertions. Local fixture suffix: ${suffix}`,
  );
} catch (error) {
  console.error(`FAIL after ${checks} HTTP checks:`, error);
  process.exitCode = 1;
}

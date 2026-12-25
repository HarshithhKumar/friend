export type SlotVote = { userId: string; choice: string };
export type CandidateSlot = {
  id: string;
  startsAt: Date | string;
  votes: SlotVote[];
};
export function rankSlots<T extends CandidateSlot>(
  slots: T[],
  members: { userId: string }[],
  historical: Record<string, number> = {},
) {
  return slots
    .map((slot) => {
      const yes = slot.votes.filter((v) => v.choice === "YES").length;
      const maybe = slot.votes.filter((v) => v.choice === "MAYBE").length;
      const no = slot.votes.filter((v) => v.choice === "NO").length;
      // Less-previously-accommodated members receive a small fairness bonus.
      const fairness = slot.votes
        .filter((v) => v.choice === "YES")
        .reduce((sum, v) => sum + 1 / (1 + (historical[v.userId] || 0)), 0);
      return {
        ...slot,
        yes,
        maybe,
        no,
        notVoted: Math.max(0, members.length - yes - maybe - no),
        score: yes * 100 + maybe * 45 + fairness * 2,
      };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
    );
}
export function candidateTimes(
  start: Date,
  end: Date,
  durationMinutes: number,
  stepMinutes: number,
  max = 120,
  opts?: { dailyStartMinute: number; dailyEndMinute: number; timeZone: string },
) {
  const result: { startsAt: Date; endsAt: Date }[] = [];
  const step = stepMinutes * 60000,
    duration = durationMinutes * 60000;
  for (
    let time = Math.ceil(start.getTime() / step) * step;
    time + duration <= end.getTime() && result.length < max;
    time += step
  ) {
    if (opts) {
      const date = new Date(time);
      const fmt = new Intl.DateTimeFormat("en-US", {
        timeZone: opts.timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const parts = fmt.formatToParts(date);
      const minute =
        (Number(parts.find((x) => x.type === "hour")?.value) % 24) * 60 +
        Number(parts.find((x) => x.type === "minute")?.value);
      if (
        minute < opts.dailyStartMinute ||
        minute + durationMinutes > opts.dailyEndMinute
      )
        continue;
    }
    result.push({
      startsAt: new Date(time),
      endsAt: new Date(time + duration),
    });
  }
  return result;
}
export function weeklyMatches(
  date: Date,
  durationMinutes: number,
  blocks: { weekday: number; startMinute: number; endMinute: number }[],
  timeZone = "Asia/Kolkata",
) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const day = parts.find((v) => v.type === "weekday")?.value || "Sun";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    day,
  );
  const start =
    (Number(parts.find((v) => v.type === "hour")?.value) % 24) * 60 +
    Number(parts.find((v) => v.type === "minute")?.value);
  return blocks.some(
    (v) =>
      v.weekday === weekday &&
      v.startMinute <= start &&
      v.endMinute >= start + durationMinutes,
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Clock3, Plus, Trash2 } from "lucide-react";
import {
  FriendShell,
  FriendButton,
  requestJSON,
  RequestError,
} from "@/components/friend-ui";

type Block = { weekday: number; startMinute: number; endMinute: number };
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];
const hours = Array.from({ length: 18 }, (_, index) => index + 6);
const toTime = (n: number) =>
  `${Math.floor(n / 60)
    .toString()
    .padStart(2, "0")}:${(n % 60).toString().padStart(2, "0")}`;
const fromTime = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
};
const formatHour = (hour: number) =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric" }).format(
    new Date(2020, 0, 1, hour),
  );
function mergeDayWindows(windows: Block[]) {
  const merged: Block[] = [];
  for (const window of [...windows].sort(
    (a, b) => a.startMinute - b.startMinute,
  )) {
    const last = merged[merged.length - 1];
    if (last && window.startMinute <= last.endMinute) {
      last.endMinute = Math.max(last.endMinute, window.endMinute);
    } else {
      merged.push({ ...window });
    }
  }
  return merged;
}
function nextHourWindows(blocks: Block[], weekday: number, startMinute: number) {
  const endMinute = startMinute + 60;
  const existing = blocks.filter((block) => block.weekday === weekday);
  const rest = blocks.filter((block) => block.weekday !== weekday);
  const selected = existing.some(
    (block) => block.startMinute <= startMinute && block.endMinute >= endMinute,
  );
  const next = selected
    ? existing.flatMap((block) => {
        if (block.startMinute > startMinute || block.endMinute < endMinute)
          return [block];
        return [
          ...(block.startMinute < startMinute
            ? [{ ...block, endMinute: startMinute }]
            : []),
          ...(block.endMinute > endMinute
            ? [{ ...block, startMinute: endMinute }]
            : []),
        ];
      })
    : [...existing, { weekday, startMinute, endMinute }];
  return [...rest, ...mergeDayWindows(next)].sort(
    (a, b) => a.weekday - b.weekday || a.startMinute - b.startMinute,
  );
}

export default function Availability() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [unauthenticated, setUnauthenticated] = useState(false);

  useEffect(() => {
    requestJSON<{ blocks: Block[] }>("/api/friend/availability")
      .then((value) => setBlocks(value.blocks))
      .catch((cause: unknown) => {
        if (cause instanceof RequestError && cause.status === 401) {
          setUnauthenticated(true);
          return;
        }
        setError(
          cause instanceof Error ? cause.message : "Unable to load availability",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  function toggleHour(weekday: number, startMinute: number) {
    setBlocks((current) => {
      const next = nextHourWindows(current, weekday, startMinute);
      return next.length <= 35 ? next : current;
    });
    setNotice("");
  }

  function updateBlock(
    previous: Block,
    update: (block: Block) => Block,
  ) {
    setBlocks((current) =>
      current.map((block) =>
        block.weekday === previous.weekday &&
        block.startMinute === previous.startMinute &&
        block.endMinute === previous.endMinute
          ? update(block)
          : block,
      ),
    );
    setNotice("");
  }

  async function save() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJSON("/api/friend/availability", {
        method: "PUT",
        body: JSON.stringify({ blocks }),
      });
      setNotice(
        "Your weekly hours are saved. They’re only shared when you apply them to a poll.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save schedule",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <FriendShell>
      <div className="pullup-page-heading">
        <div>
          <p>03 / AVAILABILITY</p>
          <h1>Find the overlap.</h1>
          <span>Select the hours that usually work. Precise windows stay editable.</span>
        </div>
      </div>
      {unauthenticated ? (
        <section className="friend-card mx-auto max-w-xl p-7 text-center">
          <Clock3 aria-hidden="true" className="mx-auto h-9 w-9" />
          <h2 className="mt-4 text-xl font-bold text-white">
            Sign in to manage availability
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Your weekly schedule is private to your account.
          </p>
          <Link
            href="/login?next=%2Favailability"
            className="friend-btn friend-btn-primary mt-5"
          >
            Sign in
          </Link>
        </section>
      ) : (
        <>
          {error && <p role="alert" className="friend-error mb-4">{error}</p>}
          {notice && <p role="status" className="friend-notice mb-4">{notice}</p>}
          {loading ? (
            <div className="friend-card p-8 text-sm text-slate-400">
              Loading your schedule…
            </div>
          ) : (
            <div className="space-y-5">
              <section className="friend-card p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-white">Weekly calendar</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Tap an hour to add or remove it.
                    </p>
                  </div>
                  <span className="friend-chip">
                    <span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm bg-[#D3F153]" />
                    Usually free
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <div className="min-w-[700px]">
                    <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] gap-1">
                      <div />
                      {days.map((day) => (
                        <div
                          key={day}
                          className="pb-2 text-center text-xs font-semibold text-slate-400"
                        >
                          {day}
                        </div>
                      ))}
                      {hours.map((hour) => (
                        <div
                          key={hour}
                          className="contents"
                        >
                          <div className="flex h-7 items-center text-[10px] text-slate-400">
                            {formatHour(hour)}
                          </div>
                          {weekdayOrder.map((weekday) => {
                            const startMinute = hour * 60;
                            const selected = blocks.some(
                              (block) =>
                                block.weekday === weekday &&
                                block.startMinute <= startMinute &&
                                block.endMinute >= startMinute + 60,
                            );
                            const dayLabel =
                              days[weekdayOrder.indexOf(weekday)];
                            return (
                              <button
                                key={`${weekday}-${hour}`}
                                type="button"
                                aria-label={`${dayLabel}, ${formatHour(hour)} to ${formatHour(hour + 1)}${selected ? ", available" : ", unavailable"}`}
                                aria-pressed={selected}
                                title={`${dayLabel} ${formatHour(hour)}–${formatHour(hour + 1)}`}
                                onClick={() =>
                                  toggleHour(weekday, startMinute)
                                }
                                className={`h-7 rounded-[6px] border transition-colors ${selected ? "border-[#D3F153] bg-[#D3F153]" : "border-[#24382B]/10 bg-[#F5F4ED] hover:border-[#24382B]/30 hover:bg-[#EEF0E8]"}`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {blocks.length >= 35 && (
                  <p className="mt-3 text-xs text-slate-500">
                    Schedule limit reached. Combine or remove a time window to add more.
                  </p>
                )}
              </section>

              <section className="friend-card p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-white">Time windows</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Fine-tune exact start and end times.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="friend-btn friend-btn-secondary"
                    disabled={blocks.length >= 35}
                    onClick={() => {
                      setBlocks((current) => [
                        ...current,
                        { weekday: 1, startMinute: 1080, endMinute: 1320 },
                      ]);
                      setNotice("");
                    }}
                  >
                    <Plus aria-hidden="true" className="h-4 w-4" />
                    Add window
                  </button>
                </div>
                {blocks.length ? (
                  <div className="divide-y divide-[#24382B]/10">
                    {blocks.map((block) => {
                      const day = weekdayOrder
                        .map((weekday, index) => ({ weekday, label: days[index] }))
                        .find((item) => item.weekday === block.weekday)?.label;
                      return (
                        <div
                          key={`${block.weekday}-${block.startMinute}-${block.endMinute}`}
                          className="grid grid-cols-2 gap-2 py-3 sm:grid-cols-[100px_1fr_1fr_40px] sm:items-center"
                        >
                          <span className="col-span-2 text-sm font-semibold text-white sm:col-span-1">
                            {day}
                          </span>
                          <input
                            aria-label={`${day} free from`}
                            type="time"
                            className="friend-input"
                            value={toTime(block.startMinute)}
                            onChange={(event) =>
                              updateBlock(block, (current) => ({
                                ...current,
                                startMinute: fromTime(event.target.value),
                              }))
                            }
                          />
                          <input
                            aria-label={`${day} free until`}
                            type="time"
                            className="friend-input"
                            value={toTime(block.endMinute)}
                            onChange={(event) =>
                              updateBlock(block, (current) => ({
                                ...current,
                                endMinute: fromTime(event.target.value),
                              }))
                            }
                          />
                          <button
                            type="button"
                            aria-label={`Remove ${day} time window`}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-[#EEF0E8] hover:text-[#24382B]"
                            onClick={() =>
                              setBlocks((current) =>
                                current.filter((item) => item !== block),
                              )
                            }
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-lg bg-[#F5F4ED] p-4 text-sm text-slate-500">
                    No time windows selected. Pick hours in the calendar or add a window.
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#24382B]/10 pt-5">
                  <span className="text-xs text-slate-500">
                    Uses your local timezone when applied to a poll.
                  </span>
                  <FriendButton onClick={save} disabled={busy}>
                    <Check aria-hidden="true" className="h-4 w-4" />
                    {busy ? "Saving…" : "Save availability"}
                  </FriendButton>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </FriendShell>
  );
}

"use client";
import { PullupSkeleton } from "@/components/pullup-skeleton";
import { useEffect, useRef, useState } from "react";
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
function nextHourWindows(blocks: Block[], weekday: number, startMinute: number, enable?: boolean) {
  const endMinute = startMinute + 60;
  const existing = blocks.filter((block) => block.weekday === weekday);
  const rest = blocks.filter((block) => block.weekday !== weekday);
  const selected = existing.some(
    (block) => block.startMinute <= startMinute && block.endMinute >= endMinute,
  );
  const next = (enable === undefined ? selected : !enable)
    ? existing.flatMap((block) => {
        if (block.startMinute >= endMinute || block.endMinute <= startMinute)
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
  const [dirty, setDirty] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const paint = useRef<{ enable: boolean; seen: Set<string> } | null>(null);
  const pointerKind = useRef("");
  useEffect(() => {
    const stop = () => { paint.current = null; };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
    };
  }, []);
  const dayMinutes = weekdayOrder.map(day => mergeDayWindows(blocks.filter(b => b.weekday === day && b.endMinute > b.startMinute)).reduce((sum, b) => sum + b.endMinute - b.startMinute, 0));
  const totalMinutes = dayMinutes.reduce((sum, n) => sum + n, 0);

  useEffect(() => {
    requestJSON<{ blocks: Block[] }>("/api/friend/availability")
      .then((value) => setBlocks(value.blocks))
      .catch((cause: unknown) => {
        if (cause instanceof RequestError && cause.status === 401) {
          setUnauthenticated(true);
          return;
        }
        setLoadFailed(true);
        setError(
          cause instanceof Error ? cause.message : "Unable to load availability",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  function toggleHour(weekday: number, startMinute: number, enable?: boolean) {
    setBlocks((current) => {
      const next = nextHourWindows(current, weekday, startMinute, enable);
      return next.length <= 35 ? next : current;
    });
    setNotice("");
    setDirty(true);
  }

  function updateBlock(index: number, update: (block: Block) => Block) {
    setBlocks(current => current.map((block, i) => i === index ? update(block) : block));
    setNotice("");
    setDirty(true);
  }

  async function save() {
    if (busy) return;
    if (blocks.some(b => !Number.isInteger(b.startMinute) || !Number.isInteger(b.endMinute) || b.startMinute < 0 || b.endMinute > 1440 || b.endMinute <= b.startMinute)) {
      setError("Each time window needs an end time after its start time.");
      return;
    }
    if (new Set(blocks.map(b => b.weekday + "-" + b.startMinute + "-" + b.endMinute)).size !== blocks.length) {
      setError("Remove duplicate time windows before saving.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestJSON("/api/friend/availability", {
        method: "PUT",
        body: JSON.stringify({ blocks }),
      });
      setDirty(false);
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
          <p>Your weekly rhythm</p>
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
            <PullupSkeleton label="Loading your schedule…" variant="calendar" />
          ) : loadFailed ? (
            <div className="friend-card p-6"><p>Your saved schedule could not be loaded. Reload before editing to avoid overwriting it.</p><FriendButton className="friend-btn friend-btn-primary mt-4" onClick={() => window.location.reload()}>Try again</FriendButton></div>
          ) : (
            <div className="space-y-5">
              <section className="v31-availability-overview">
                <div><p>FREE EACH WEEK</p><strong>{Math.floor(totalMinutes / 60)}h {totalMinutes % 60 ? totalMinutes % 60 + "m" : ""}</strong><span>{dayMinutes.filter(Boolean).length} of 7 days available</span></div>
                <div className="v31-week-bars">{days.map((day, i) => <div key={day} title={day + ": " + (dayMinutes[i] / 60).toFixed(1) + " hours"}><div className="v31-week-track"><span style={{height: (dayMinutes[i] / 1440 * 100) + "%"}}/></div><span>{day}</span></div>)}</div>
              </section>
              <section className="friend-card p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-white">Weekly calendar</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Click or drag across hours to paint your free time. On mobile, tap each hour.
                    </p>
                  </div>
                  <span className="friend-chip">
                    <span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm bg-[#D3F153]" />
                    Usually free
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <div className="min-w-[520px] v31-calendar">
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
                                disabled={busy}
                                onPointerDown={(event) => {
                                  pointerKind.current = event.pointerType;
                                  if (event.pointerType !== "mouse" || event.button !== 0) return;
                                  paint.current = { enable: !selected, seen: new Set([weekday + "-" + hour]) };
                                  toggleHour(weekday, startMinute, !selected);
                                }}
                                onPointerEnter={(event) => {
                                  const active = paint.current;
                                  const key = weekday + "-" + hour;
                                  if (!active || event.pointerType !== "mouse" || !(event.buttons & 1) || active.seen.has(key)) return;
                                  active.seen.add(key);
                                  toggleHour(weekday, startMinute, active.enable);
                                }}
                                onClick={(event) => {
                                  if (event.detail === 0 || pointerKind.current !== "mouse") toggleHour(weekday, startMinute);
                                }}
                                className="v31-hour"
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
                    disabled={busy || blocks.length >= 35}
                    onClick={() => {
                      setBlocks(current => {
                        const candidates = weekdayOrder.flatMap(weekday => hours.map(hour => ({weekday, startMinute: hour * 60, endMinute: hour * 60 + 60})));
                        const next = candidates.find(candidate => !current.some(block => block.weekday === candidate.weekday && block.startMinute < candidate.endMinute && block.endMinute > candidate.startMinute));
                        return next ? [...current, next] : current;
                      });
                      setNotice("");
                      setDirty(true);
                    }}
                  >
                    <Plus aria-hidden="true" className="h-4 w-4" />
                    Add window
                  </button>
                </div>
                {blocks.length ? (
                  <div className="divide-y divide-[#24382B]/10">
                    {blocks.map((block, index) => {
                      const day = weekdayOrder
                        .map((weekday, index) => ({ weekday, label: days[index] }))
                        .find((item) => item.weekday === block.weekday)?.label;
                      return (
                        <div
                          key={index}
                          className="grid grid-cols-2 gap-2 py-3 sm:grid-cols-[100px_1fr_1fr_40px] sm:items-center"
                        >
                          <select aria-label={`Day for window ${index + 1}`} disabled={busy} className="friend-input col-span-2 sm:col-span-1" value={block.weekday} onChange={event => updateBlock(index, current => ({...current, weekday: Number(event.target.value)}))}>{weekdayOrder.map((weekday, i) => <option key={weekday} value={weekday}>{days[i]}</option>)}</select>
                          <input
                            disabled={busy}
                            aria-label={`${day} free from`}
                            type="time"
                            className="friend-input"
                            value={Number.isFinite(block.startMinute) ? toTime(block.startMinute) : ""}
                            onChange={(event) =>
                              updateBlock(index, (current) => ({
                                ...current,
                                startMinute: fromTime(event.target.value),
                              }))
                            }
                          />
                          <input
                            disabled={busy}
                            aria-label={`${day} free until (00:00 means midnight)`}
                            type="time"
                            className="friend-input"
                            value={Number.isFinite(block.endMinute) ? toTime(block.endMinute % 1440) : ""}
                            onChange={(event) =>
                              updateBlock(index, (current) => ({
                                ...current,
                                endMinute: fromTime(event.target.value) || (event.target.value === "00:00" ? 1440 : NaN),
                              }))
                            }
                          />
                          <button
                            type="button"
                            aria-label={`Remove ${day} time window`}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-[#EEF0E8] hover:text-[#24382B]"
                            disabled={busy}
                            onClick={() => {
                              setBlocks((current) => current.filter((item) => item !== block));
                              setDirty(true);
                              setNotice("");
                            }}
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
                    {dirty ? "Unsaved changes" : "Uses your local timezone when applied to a poll."}
                  </span>
                  <FriendButton onClick={save} disabled={busy || !dirty}>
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

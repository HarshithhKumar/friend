"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, Users } from "lucide-react";
import {
  FriendShell,
  FriendButton,
  CopyLink,
  requestJSON,
  RequestError,
} from "@/components/friend-ui";

type Group = {
  id: string;
  name: string;
  description?: string;
  inviteToken: string;
  members: { userId: string; user: { name: string } }[];
};

export default function Groups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [joining, setJoining] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [returnTo, setReturnTo] = useState("/groups");
  const [origin, setOrigin] = useState("");

  async function reload() {
    const response = await requestJSON<{ groups: Group[] }>("/api/friend/groups");
    setGroups(response.groups);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("join");
    const invite = params.get("invite");
    const load = async () => {
      setReturnTo(`${window.location.pathname}${window.location.search}`);
      setOrigin(window.location.origin);
      if (id && invite) {
        setJoining(true);
        try {
          await requestJSON(
            `/api/friend/groups/${encodeURIComponent(id)}/join`,
            { method: "POST", body: JSON.stringify({ invite }) },
          );
          setNotice("Welcome to your new group!");
        } finally {
          setJoining(false);
        }
      }
      await reload();
    };
    Promise.resolve()
      .then(load)
      .catch((cause: unknown) => {
        if (cause instanceof RequestError && cause.status === 401) {
          setUnauthenticated(true);
          return;
        }
        setError(
          cause instanceof Error ? cause.message : "Unable to load groups",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestJSON("/api/friend/groups", {
        method: "POST",
        body: JSON.stringify({ name, description }),
      });
      setName("");
      setDescription("");
      await reload();
      setNotice("Group created. Share the invite link with your friends.");
    } catch (cause) {
      if (cause instanceof RequestError && cause.status === 401) {
        setUnauthenticated(true);
      } else {
        setError(
          cause instanceof Error ? cause.message : "Unable to create group",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <FriendShell>
      <div className="pullup-page-heading">
        <div>
          <p>05 / FRIEND GROUPS</p>
          <h1>The gang.</h1>
          <span>Keep your regulars close and start the next plan faster.</span>
        </div>
      </div>
      {unauthenticated ? (
        <section className="friend-card mx-auto max-w-xl p-7 text-center sm:p-10">
          <Users aria-hidden="true" className="mx-auto h-9 w-9" />
          <h2 className="mt-4 text-xl font-bold text-white">
            Sign in to see your groups
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to join this invite or manage your circles.
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(returnTo)}`}
            className="friend-btn friend-btn-primary mt-5"
          >
            Sign in and continue
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <>
          {error && <p role="alert" className="friend-error mb-5">{error}</p>}
          {notice && <p role="status" className="friend-notice mb-5">{notice}</p>}
          {joining && (
            <p className="mb-4 text-sm text-slate-400">Joining your group…</p>
          )}
          {loading ? (
            <div className="friend-card p-8 text-sm text-slate-400">
              Loading your groups…
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
              <section className="space-y-3">
                {groups.length === 0 ? (
                  <div className="friend-card p-8 text-center">
                    <Users aria-hidden="true" className="mx-auto h-9 w-9" />
                    <h2 className="mt-4 text-xl font-semibold text-white">
                      Start with your first circle
                    </h2>
                    <p className="mt-2 text-sm text-slate-400">
                      Create a group and invite the people you plan with.
                    </p>
                  </div>
                ) : (
                  groups.map((group) => (
                    <article
                      className="friend-card p-4 sm:p-5"
                      key={group.id}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h2 className="break-words text-lg font-bold text-white">
                            {group.name}
                          </h2>
                          <p className="mt-1 text-sm text-slate-400">
                            {group.members.length}{" "}
                            {group.members.length === 1 ? "member" : "members"}
                          </p>
                        </div>
                        <div
                          className="flex items-center -space-x-2"
                          aria-label={`${group.members.length} group members`}
                        >
                          {group.members.slice(0, 5).map((member) => (
                            <span
                              key={member.userId}
                              title={member.user.name}
                              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FBFAF5] bg-[#E8EBE1] text-xs font-bold text-[#24382B]"
                            >
                              {member.user.name.trim().charAt(0).toUpperCase()}
                            </span>
                          ))}
                          {group.members.length > 5 && (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FBFAF5] bg-[#24382B] text-[10px] font-semibold text-[#F5F4ED]">
                              +{group.members.length - 5}
                            </span>
                          )}
                        </div>
                      </div>
                      {group.description && (
                        <p className="mt-3 break-words text-sm text-slate-400">
                          {group.description}
                        </p>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2">
                        <CopyLink
                          label="Assemble the council"
                          url={`${origin}/groups?join=${group.id}&invite=${group.inviteToken}`}
                        />
                        <Link
                          className="friend-btn friend-btn-secondary"
                          href={`/plans/new?group=${group.id}`}
                        >
                          <Plus aria-hidden="true" className="h-4 w-4" />
                          Plan with group
                        </Link>
                      </div>
                    </article>
                  ))
                )}
              </section>
              <form onSubmit={create} className="friend-card h-fit space-y-4 p-5">
                <div>
                  <p className="friend-eyebrow">Create a circle</p>
                  <h2 className="mt-2 text-xl font-bold text-white">
                    Bring your people together.
                  </h2>
                </div>
                <div>
                  <label className="friend-label" htmlFor="group-name">
                    Group name
                  </label>
                  <input
                    id="group-name"
                    className="friend-input"
                    required
                    minLength={3}
                    maxLength={80}
                    placeholder="Sunday football gang"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div>
                  <label className="friend-label" htmlFor="group-description">
                    Description (optional)
                  </label>
                  <textarea
                    id="group-description"
                    className="friend-input min-h-24"
                    maxLength={300}
                    placeholder="What brings you together?"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </div>
                <FriendButton type="submit" disabled={busy}>
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  {busy ? "Creating…" : "Create group"}
                </FriendButton>
                <p className="text-xs leading-5 text-slate-500">
                  Only people with your invitation link can join.
                </p>
              </form>
            </div>
          )}
        </>
      )}
    </FriendShell>
  );
}

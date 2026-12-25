"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, LogOut, UserCircle } from "lucide-react";
import {
  FriendShell,
  FriendTitle,
  FriendButton,
  requestJSON,
} from "@/components/friend-ui";
type Profile = {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  city: string | null;
  location: string | null;
  upiId: string | null;
};
export default function Account() {
  const router = useRouter(),
    [profile, setProfile] = useState<Profile | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  useEffect(() => {
    requestJSON<{ user: Profile }>("/api/friend/me")
      .then((v) => setProfile(v.user))
      .catch((e) => setError(e.message));
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setBusy(true);
    setError("");
    try {
      await requestJSON("/api/friend/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          bio: profile.bio || "",
          city: profile.city || "",
          location: profile.location || "",
          upiId: profile.upiId || "",
        }),
      });
      setNotice("Account updated.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    try {
      await requestJSON("/api/auth/logout", { method: "POST" });
      window.location.assign("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign out");
      setBusy(false);
    }
  }
  return (
    <FriendShell>
      <Link
        href="/plans"
        className="mb-5 inline-flex items-center gap-2 text-sm text-[#24382B]"
      >
        <ArrowLeft className="h-4 w-4" /> Plans
      </Link>
      <FriendTitle
        eyebrow="Your corner of the circle"
        title="Account settings"
        description="Manage how your name and payment information appear to friends."
      />
      {error && <p className="friend-error mb-5">{error}</p>}
      {notice && <p className="friend-notice mb-5">{notice}</p>}
      {!profile ? (
        <div className="friend-card p-10 text-slate-400">
          Loading your profile…{" "}
          <Link href="/login" className="underline">
            Sign in
          </Link>
        </div>
      ) : (
        <form
          onSubmit={save}
          className="friend-card mx-auto max-w-2xl space-y-5 p-6 sm:p-8"
        >
          <div className="mb-4 flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8EBE1] text-[#24382B]">
              <UserCircle className="h-9 w-9" />
            </span>
            <div>
              <p className="font-bold text-white">{profile.name}</p>
              <p className="text-sm text-slate-400">{profile.email}</p>
            </div>
          </div>
          <div>
            <label className="friend-label">Display name</label>
            <input
              className="friend-input"
              required
              minLength={2}
              maxLength={80}
              value={profile.name}
              onChange={(e) =>
                setProfile((v) => v && { ...v, name: e.target.value })
              }
            />
          </div>
          <div>
            <label className="friend-label">Bio</label>
            <textarea
              className="friend-input min-h-24"
              value={profile.bio || ""}
              maxLength={350}
              onChange={(e) =>
                setProfile((v) => v && { ...v, bio: e.target.value })
              }
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="friend-label">City</label>
              <input
                className="friend-input"
                value={profile.city || ""}
                maxLength={80}
                onChange={(e) =>
                  setProfile((v) => v && { ...v, city: e.target.value })
                }
                placeholder="Hyderabad"
              />
            </div>
            <div>
              <label className="friend-label">Area (optional)</label>
              <input
                className="friend-input"
                value={profile.location || ""}
                maxLength={180}
                onChange={(e) =>
                  setProfile((v) => v && { ...v, location: e.target.value })
                }
                placeholder="Miyapur"
              />
            </div>
          </div>
          <div>
            <label className="friend-label">
              UPI ID · shared with joined plan members
            </label>
            <input
              className="friend-input"
              value={profile.upiId || ""}
              onChange={(e) =>
                setProfile((v) => v && { ...v, upiId: e.target.value })
              }
              placeholder="name@upi"
            />
            <p className="mt-2 text-xs text-slate-500">
              Only share a payment handle you want people in your plans to use.
              Actual payments are never verified by this website.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <FriendButton type="submit" disabled={busy}>
              <Check className="h-4 w-4" /> Save profile
            </FriendButton>
            <button
              type="button"
              disabled={busy}
              onClick={logout}
              className="friend-btn friend-btn-secondary"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </form>
      )}
    </FriendShell>
  );
}

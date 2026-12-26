"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, LogOut, UserCircle } from "lucide-react";
import {
  FriendShell,
  FriendButton,
  requestJSON,
} from "@/components/friend-ui";
import { ThemeToggle } from "@/components/theme-toggle";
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
    [notice, setNotice] = useState(""),
    [reduceMotion, setReduceMotion] = useState(
      () => typeof document !== "undefined" && document.documentElement.dataset.motion === "reduce",
    );
  useEffect(() => {
    requestJSON<{ user: Profile }>("/api/friend/me")
      .then((v) => setProfile(v.user))
      .catch((e) => setError(e.message));
  }, []);
  function toggleMotion() {
    const next = !reduceMotion;
    setReduceMotion(next);
    document.documentElement.dataset.motion = next ? "reduce" : "standard";
    try {
      window.localStorage.setItem("pullup-motion", next ? "reduce" : "standard");
    } catch {
      // Motion preference remains active for this page session.
    }
  }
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
      <div className="pullup-page-heading">
        <div>
          <p>12 / PREFERENCES</p>
          <h1>Make it yours.</h1>
          <span>Manage your profile, appearance, and accessibility.</span>
        </div>
      </div>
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
        <div className="pullup-account-grid">
        <form
          onSubmit={save}
          className="friend-card space-y-5 p-6 sm:p-8"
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
        <aside className="friend-card h-fit space-y-5 p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold">Appearance</h2>
            <p className="mt-2 text-sm text-slate-400">Keep your preference while you move between screens.</p>
          </div>
          <ThemeToggle />
          <div className="border-t border-[#24382B]/10 pt-5">
            <h3 className="text-xl font-bold">Motion</h3>
            <p className="mt-2 text-sm text-slate-400">Reduce decorative motion and skip animated transitions.</p>
            <button type="button" className="friend-btn friend-btn-secondary mt-4" onClick={toggleMotion} aria-pressed={reduceMotion}>
              {reduceMotion ? "Use standard motion" : "Reduce motion"}
            </button>
          </div>
          <button type="button" disabled={busy} onClick={logout} className="friend-btn friend-btn-secondary">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <p className="text-xs text-slate-500">Motion: {reduceMotion ? "Reduced" : "Standard"}</p>
        </aside>
        </div>
      )}
    </FriendShell>
  );
}

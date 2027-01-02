"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Download, Smartphone, Check } from "lucide-react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
const InstallContext = createContext<{ prompt: InstallEvent | null; clear: () => void; installed: boolean }>({ prompt: null, clear: () => {}, installed: false });

export function PwaProvider({ children }: { children: ReactNode }) {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    function capture(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    }
    function onInstalled() { setPrompt(null); setInstalled(true); }
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", onInstalled);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
        // Installing and navigating online remain available if offline support fails.
      });
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  return <InstallContext.Provider value={{ prompt, clear: () => setPrompt(null), installed }}>{children}</InstallContext.Provider>;
}

export function PwaInstall() {
  const { prompt, clear, installed } = useContext(InstallContext);
  const [instructions, setInstructions] = useState(false);
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  async function install() {
    if (!prompt) { setInstructions(value => !value); return; }
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") setAccepted(true);
    } catch { setInstructions(true); }
    finally { clear(); setBusy(false); }
  }
  return <div className="pullup-install">
    {installed || accepted ? <span role="status" className="inline-flex items-center gap-2 text-sm"><Check className="size-4" aria-hidden="true" /> {installed ? "PullUp is installed" : "Installation requested"}</span> : <button type="button" onClick={install} disabled={busy} className="friend-btn friend-btn-secondary" aria-expanded={prompt ? undefined : instructions}>
      <Download className="size-4" aria-hidden="true" /> {busy ? "Opening installer…" : "Install PullUp"}
    </button>}
    {instructions && !installed && !accepted && <div className="pullup-install-help" role="status">
      <Smartphone className="size-4 shrink-0" aria-hidden="true" />
      <p>On iPhone or iPad: open Safari’s Share menu and choose <strong>Add to Home Screen</strong>. On Android or desktop: open your browser menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>, if available. Plans and payments need internet access.</p>
    </div>}
  </div>;
}

"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";
const storageKey = "pullup-theme";

function currentTheme(): Theme {
  const theme = document.documentElement.dataset.theme;
  if (theme === "light" || theme === "dark") return theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const syncTheme = () => setTheme(currentTheme());
    syncTheme();
    window.addEventListener("pullup-theme-change", syncTheme);
    const syncStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        document.documentElement.dataset.theme = event.newValue;
        setTheme(event.newValue);
      }
    };
    window.addEventListener("storage", syncStorage);
    return () => {
      window.removeEventListener("pullup-theme-change", syncTheme);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "dark" ? "#141D17" : "#F5F4ED");
    setTheme(next);
    window.dispatchEvent(new Event("pullup-theme-change"));
    try {
      window.localStorage.setItem(storageKey, next);
    } catch (error) {
      console.error("Could not save PullUp theme preference.", error);
    }
  }

  const label = theme === "light" ? "Switch to dark mode" : "Switch to light mode";
  const Icon = theme === "light" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
      className="theme-toggle"
    >
      <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
      <span className="theme-toggle-label">{theme === "light" ? "Dark mode" : "Light mode"}</span>
    </button>
  );
}

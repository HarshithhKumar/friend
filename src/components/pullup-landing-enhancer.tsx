"use client";
import { useEffect, useRef, useState } from "react";

const chapters = [
  ["how-it-works", "Timing"], ["venue", "Places"], ["expenses", "Expenses"], ["crew", "Crew"],
] as const;

export function PullupLandingEnhancer() {
  const rail = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string>(chapters[0][0]);
  useEffect(() => {
    const nav = rail.current;
    if (!nav) return;
    const header = document.querySelector<HTMLElement>(".v3-public-header, .v3-app-header");
    const items = Array.from(document.querySelectorAll<HTMLElement>(".v3-reveal"));
    const sections = chapters.map(([id]) => document.getElementById(id));
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const configure = () => {
      observer?.disconnect();
      items.forEach(item => item.classList.remove("v3-motion-ready"));
      if (!("IntersectionObserver" in window) || media.matches || document.documentElement.dataset.motion === "reduce") return;
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("v3-visible");
          observer?.unobserve(entry.target);
        }
      }), { threshold: 0, rootMargin: "0px 0px -12% 0px" });
      items.forEach(item => {
        if (!item.classList.contains("v3-visible")) {
          item.classList.add("v3-motion-ready");
          observer?.observe(item);
        }
      });
    };
    let frame = 0;
    let current = chapters[0][0] as string;
    const update = () => {
      frame = 0;
      const headerHeight = header?.offsetHeight ?? 0;
      nav.parentElement?.style.setProperty("--v33-header-height", headerHeight + "px");
      nav.parentElement?.style.setProperty("--v33-rail-height", nav.offsetHeight + "px");
      const threshold = headerHeight + nav.offsetHeight + 56;
      let next = chapters[0][0] as string;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= threshold) next = chapters[index][0];
      });
      if (next !== current) { current = next; setActive(next); }
      const first = sections[0]?.getBoundingClientRect().top ?? 0;
      const last = sections[sections.length - 1]?.getBoundingClientRect().bottom ?? first;
      const progress = Math.min(1, Math.max(0, (threshold - first) / Math.max(1, last - first)));
      nav.style.setProperty("--v33-progress", String(progress));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    if (header) resize.observe(header);
    resize.observe(nav);
    const settings = new MutationObserver(configure);
    settings.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    media.addEventListener("change", configure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    configure();
    schedule();
    return () => {
      observer?.disconnect(); resize.disconnect(); settings.disconnect();
      media.removeEventListener("change", configure);
      window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      items.forEach(item => item.classList.remove("v3-motion-ready"));
      nav.parentElement?.style.removeProperty("--v33-header-height");
      nav.parentElement?.style.removeProperty("--v33-rail-height");
    };
  }, []);
  return (
    <nav ref={rail} className="v33-chapters" aria-label="Explore how PullUp works">
      {chapters.map(([id, label]) => <a key={id} href={"#" + id} aria-current={active === id ? "location" : undefined}>{label}</a>)}
      <span className="v33-progress" aria-hidden="true" />
    </nav>
  );
}

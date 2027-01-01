"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

export function PullupRouteMotion({ children }: { children: ReactNode }) {
  const path = usePathname();
  const previous = useRef(path);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (previous.current === path) return;
    previous.current = path;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = () => media.matches || document.documentElement.dataset.motion === "reduce";
    if (reduced() || !content.current?.animate) return;
    const animation = content.current.animate(
      [{ opacity: .84, translate: "0 7px" }, { opacity: 1, translate: "0 0" }],
      { duration: 220, easing: "cubic-bezier(.22,.72,.24,1)" },
    );
    const cancelIfReduced = () => { if (reduced()) animation.cancel(); };
    const observer = new MutationObserver(cancelIfReduced);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    media.addEventListener("change", cancelIfReduced);
    return () => { animation.cancel(); observer.disconnect(); media.removeEventListener("change", cancelIfReduced); };
  }, [path]);
  return <div ref={content} className="v33-route-content">{children}</div>;
}

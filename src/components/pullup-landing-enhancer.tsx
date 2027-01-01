"use client";
import { useEffect } from "react";

export function PullupLandingEnhancer() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(".v3-reveal"));
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce") return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("v3-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    items.forEach(item => { item.classList.add("v3-motion-ready"); observer.observe(item); });
    return () => { observer.disconnect(); items.forEach(item => item.classList.remove("v3-motion-ready")); };
  }, []);
  return null;
}

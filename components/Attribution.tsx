"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { detectAttribution } from "@/lib/tracking";

/** Remembers where the visitor came from (TikTok, Facebook…) and runs scroll reveals. */
export function Attribution() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      const found = detectAttribution();
      const saved = sessionStorage.getItem("eb_attr");
      // An ad click always wins; otherwise keep the first source of the visit.
      if (!saved || found.source !== "Direct") sessionStorage.setItem("eb_attr", JSON.stringify(found));
    } catch {}
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)");
    if (!("IntersectionObserver" in window) || !els.length) return;
    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}

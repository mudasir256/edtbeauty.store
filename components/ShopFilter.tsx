"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { categories, type Category } from "@/lib/products";

type F = Category | "All";

function Inner({ counts, children }: { counts: Record<string, number>; children: React.ReactNode }) {
  const q = useSearchParams();
  const [f, setF] = useState<F>("All");

  useEffect(() => {
    const c = q.get("c");
    if (c && categories.some((x) => x.id === c)) setF(c as Category);
  }, [q]);

  function pick(next: F) {
    setF(next);
    const url = next === "All" ? "/shop/" : `/shop/?c=${next}`;
    window.history.replaceState(null, "", url);
  }

  const tabs: { id: F; label: string }[] = [{ id: "All", label: "All" }, ...categories.map((c) => ({ id: c.id, label: c.label }))];

  return (
    <div data-filter={f}>
      <div className="no-scrollbar -mx-4 mb-10 flex justify-start gap-1.5 overflow-x-auto sm:gap-2 px-4 pb-1 sm:mb-12 sm:justify-center" role="tablist" aria-label="Filter by category">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={f === t.id}
            onClick={() => pick(t.id)}
            className={`flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[13px] transition sm:px-5 ${
              f === t.id ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-stone hover:border-ink hover:text-ink"
            }`}
          >
            {t.label}
            <span className={`hidden text-[11px] tabular-nums sm:inline ${f === t.id ? "text-gold-soft" : "text-stone-muted"}`}>
              {counts[t.id] ?? 0}
            </span>
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}

/** Category tabs; cards are filtered with CSS (data-cat), so no product data ships to the browser. */
export function ShopFilter(props: { counts: Record<string, number>; children: React.ReactNode }) {
  return (
    <Suspense fallback={<div>{props.children}</div>}>
      <Inner {...props} />
    </Suspense>
  );
}

"use client";

import { useEffect, useState } from "react";
import { deliveryWindow } from "@/lib/site";
import { IconTruck } from "./Icons";

/** Computed in the browser, so the date is always today's (the site is static). */
export function DeliveryEstimate({ className = "" }: { className?: string }) {
  const [text, setText] = useState("");
  useEffect(() => setText(deliveryWindow()), []);
  return (
    <p className={`flex items-center gap-2 text-sm ${className}`} aria-live="polite">
      <IconTruck className="h-4 w-4 shrink-0 text-gold-deep" />
      <span className="text-stone">
        Order today, expected{" "}
        <span className="font-medium text-ink">
          {text
            ? text.split(" – ").map((d, i) => (
                <span key={d}>
                  {i ? " – " : ""}
                  <span className="whitespace-nowrap">{d}</span>
                </span>
              ))
            : "in 2–5 working days"}
        </span>
      </span>
    </p>
  );
}

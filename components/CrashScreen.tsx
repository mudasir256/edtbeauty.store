"use client";

import { useEffect, useState } from "react";
import { reloadOnce, reportClientError } from "@/lib/recover";

/** Shown instead of the browser's "Application error": reloads once by itself, then offers a button. */
export function CrashScreen({ error }: { error: Error & { digest?: string } }) {
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => {
    reportClientError("react", error?.message || "unknown", error?.stack || "");
    if (!reloadOnce()) setGaveUp(true);
  }, [error]);

  return (
    <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: "2rem", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
      <div>
        <p style={{ fontSize: 18, color: "#16140F" }}>{gaveUp ? "The page didn't load properly." : "Loading Edit Beauty…"}</p>
        {gaveUp ? (
          <button
            type="button"
            onClick={() => location.reload()}
            style={{ marginTop: 20, height: 48, padding: "0 32px", borderRadius: 999, background: "#16140F", color: "#fff", border: 0, fontSize: 14, cursor: "pointer" }}
          >
            Reload page
          </button>
        ) : null}
      </div>
    </main>
  );
}

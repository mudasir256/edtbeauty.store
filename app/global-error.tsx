"use client";

import { CrashScreen } from "@/components/CrashScreen";

// Catches a crash anywhere else, including the layouts; replaces Next's "Application error" page.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en-PK">
      <body style={{ margin: 0, background: "#FBF8F2" }}>
        <CrashScreen error={error} />
      </body>
    </html>
  );
}

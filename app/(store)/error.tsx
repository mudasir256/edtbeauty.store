"use client";

import { CrashScreen } from "@/components/CrashScreen";

// Catches a crash inside a store page (header and footer stay).
export default function StoreError({ error }: { error: Error & { digest?: string } }) {
  return <CrashScreen error={error} />;
}

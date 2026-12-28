"use client";

import { RecoveryActions } from "@/components/app-recovery";
import type { AppError } from "@/lib/app-recovery";

export default function ErrorPage({ error, reset }: { error: AppError; reset: () => void }) {
  return <main style={{ padding: 40 }}>
    <h1>Manager could not load</h1>
    <p>No exchange action was taken. Retry the local interface.</p>
    <RecoveryActions error={error} reset={reset} />
  </main>;
}

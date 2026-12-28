"use client";

import { RecoveryActions } from "@/components/app-recovery";
import type { AppError } from "@/lib/app-recovery";

export default function GlobalError({ error, reset }: { error: AppError; reset: () => void }) {
  return <html lang="en"><head><meta name="gem-deployment-id" content={process.env.NEXT_PUBLIC_GEM_DEPLOYMENT_ID || "local"} /></head><body>
    <main>
      <h1>Manager could not load</h1>
      <p>No exchange action was taken. Retry the local interface.</p>
      <RecoveryActions error={error} reset={reset} />
    </main>
  </body></html>;
}

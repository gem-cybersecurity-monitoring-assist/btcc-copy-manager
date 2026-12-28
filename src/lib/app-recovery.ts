export type AppError = Error & { digest?: string; componentStack?: string };

export function isChunkMismatch(error: Pick<Error, "name" | "message">): boolean {
  return error.name === "ChunkLoadError" ||
    /loading (?:css )?chunk|failed to load (?:a )?chunk|failed to fetch dynamically imported module|module factory is not available|importing a module script failed|deployment mismatch/i.test(error.message);
}

export function recordAppError(error: AppError, componentStack?: string) {
  const deploymentId = document.querySelector<HTMLMetaElement>('meta[name="gem-deployment-id"]')?.content || null;
  // Keep the report useful without exporting stack URLs, browser storage or error payloads.
  const frames = (componentStack ?? error.componentStack ?? "").split("\n").flatMap((line) => {
    const name = /^\s*(?:at|in)\s+([\w.$<>-]+)/.exec(line)?.[1];
    return name ? ["at " + name] : [];
  });
  const report = {
    route: window.location.pathname,
    deploymentId,
    digest: typeof error.digest === "string" ? error.digest.slice(0, 128) : null,
    componentStack: frames.length ? frames.slice(0, 20).join("\n") : null,
    kind: isChunkMismatch(error) ? "chunk-mismatch" : "render-error",
  };
  console.error("[GEM interface recovery]", report);
  try { sessionStorage.setItem("gem-last-interface-error", JSON.stringify(report)); } catch { /* Console is available without storage. */ }
  return report;
}

export async function recoverChunkOnce(deploymentId: string | null): Promise<boolean> {
  const key = "gem-chunk-reload:" + (deploymentId ?? "unknown") + ":" + window.location.pathname;
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch { return false; } // Without a durable guard, leave reload to the user.

  const updateWorker = async () => {
    const worker = await navigator.serviceWorker?.getRegistration();
    await worker?.update();
  };
  const dropGemCaches = async () => {
    const names = await window.caches?.keys();
    await Promise.all((names ?? []).filter((name) => /^(gem-desk-shell-|btcc-live-manager-)/.test(name))
      .map((name) => window.caches.delete(name)));
  };
  await Promise.race([
    Promise.allSettled([updateWorker(), dropGemCaches()]),
    new Promise<void>((resolve) => window.setTimeout(resolve, 1500)),
  ]);
  window.location.reload();
  return true;
}

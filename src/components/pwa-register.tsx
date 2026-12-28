"use client";

import { useEffect } from "react";
import { isChunkMismatch, recordAppError, recoverChunkOnce } from "../lib/app-recovery";

export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => undefined);
    }
    function recover(error: Error) {
      if (!isChunkMismatch(error)) return;
      const report = recordAppError(error);
      void recoverChunkOnce(report.deploymentId);
    }
    function onResourceError(event: Event) {
      if (event instanceof ErrorEvent && event.error instanceof Error) {
        recover(event.error);
      } else if (event.target instanceof HTMLScriptElement || event.target instanceof HTMLLinkElement) {
        const asset = new URL(event.target instanceof HTMLScriptElement ? event.target.src : event.target.href, location.href);
        if (asset.origin === location.origin && asset.pathname.startsWith("/_next/static/")) {
          recover(new Error("Failed to load chunk"));
        }
      }
    }
    function onRejection(event: PromiseRejectionEvent) {
      if (event.reason instanceof Error) recover(event.reason);
    }
    window.addEventListener("error", onResourceError, true);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onResourceError, true);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}

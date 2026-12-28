"use client";

import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from "react";
import { isChunkMismatch, recordAppError, recoverChunkOnce, type AppError } from "../lib/app-recovery";

export function RecoveryActions({ error, reset, label = "Try again" }: { error: AppError; reset: () => void; label?: string }) {
  const [repeated, setRepeated] = useState(false);
  useEffect(() => { recordAppError(error); }, [error]);

  async function retry() {
    const report = recordAppError(error);
    if (isChunkMismatch(error)) {
      if (!await recoverChunkOnce(report.deploymentId)) setRepeated(true);
      return;
    }
    reset();
  }

  return <div>
    <button type="button" onClick={() => void retry()}>{label}</button>
    {repeated && <p role="status">A fresh version could not be loaded automatically. Reopen this page from its original link.</p>}
  </div>;
}

export class GemRenderBoundary extends Component<
  { children: ReactNode; showRecovery?: boolean },
  { error: AppError | null }
> {
  state = { error: null as AppError | null };

  static getDerivedStateFromError(error: AppError) { return { error }; }

  componentDidCatch(error: AppError, info: ErrorInfo) {
    recordAppError(error, info.componentStack ?? undefined);
    if (this.props.showRecovery && info.componentStack) {
      // Pass React's stack to subsequent retry reports, without mutating the thrown error.
      this.setState({ error: Object.assign(new Error(error.message), {
        name: error.name, digest: error.digest, componentStack: info.componentStack,
      }) });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    if (!this.props.showRecovery) return null;
    return <main style={{ padding: 40 }}>
      <h1>Manager could not load</h1>
      <p>No exchange action was taken. Retry the local interface.</p>
      <RecoveryActions error={this.state.error} reset={() => this.setState({ error: null })} />
    </main>;
  }
}

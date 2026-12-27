"use client";
// Standalone true live review (Leonard 2026-12-27): full-screen, no site
// chrome/nav, no decorative pills. Reusable component: compact variant is
// embedded across Desk pages; this full variant stays standalone.
// Data: /api/desk/live-predict (Kalshi) + Coinbase websocket ticks.
import { LivePredict } from "../../../components/live-predict.tsx";

export default function LivePredictPage() {
  return <LivePredict variant="full" />;
}

import type { Metadata } from "next";
import { UnifiedDashboard } from "@/components/unified-dashboard";
import "../copy-center.css";

export const metadata: Metadata = {
  title: "GEM Copy Center — Unified dashboard",
  description:
    "Personal unified planning dashboard: venues, leaders, caps, trader scorecard and 20-trade journal gate. No live trading.",
  robots: { index: false, follow: false },
};

export default function UnifiedDashboardPage() {
  return (
    <main className="copy-center-shell">
      <UnifiedDashboard />
    </main>
  );
}

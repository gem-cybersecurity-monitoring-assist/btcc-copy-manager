import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./usability.css";
import { WorkspaceNavigation } from "@/components/workspace-navigation";
import { DashboardReviewRunner } from "@/components/dashboard-review-runner";
import { GemRenderBoundary } from "@/components/app-recovery";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: { default: "GEM Crypto Desk", template: "%s | GEM Crypto Desk" },
  description: "GEM Crypto Desk: verified identity, live preview, Guardian $10 test, proof receipts. No custody, no public auto-copy.",
  applicationName: "GEM Crypto Desk",
  other: { "gem-deployment-id": process.env.NEXT_PUBLIC_GEM_DEPLOYMENT_ID || "local" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07111f"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><GemRenderBoundary><PwaRegister /><WorkspaceNavigation /><DashboardReviewRunner /></GemRenderBoundary>{children}</body>
    </html>
  );
}

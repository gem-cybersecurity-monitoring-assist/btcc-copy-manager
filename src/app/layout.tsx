import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./usability.css";
import { WorkspaceNavigation } from "@/components/workspace-navigation";
import { DashboardReviewRunner } from "@/components/dashboard-review-runner";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: { default: "GEM Crypto Desk", template: "%s | GEM Crypto Desk" },
  description: "GEM Crypto Desk: verified identity, live preview, Guardian $10 test, proof receipts. No custody, no public auto-copy.",
  applicationName: "GEM Crypto Desk"
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07111f"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><PwaRegister /><WorkspaceNavigation /><DashboardReviewRunner />{children}</body>
    </html>
  );
}

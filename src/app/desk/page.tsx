import type { Metadata } from "next";
import { GemCryptoDesk } from "@/components/gem-crypto-desk";
import "./desk.css";
import { deskMetadata } from "../../../lib/desk-seo.ts";

export const metadata: Metadata = deskMetadata("/desk");

export default function DeskPage() {
  return <><a className="skip-link" href="#main-content">Skip to Desk content</a><main id="main-content"><GemCryptoDesk /></main></>;
}

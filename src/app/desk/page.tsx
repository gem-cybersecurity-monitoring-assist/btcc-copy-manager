import type { Metadata } from "next";
import { PublicMarketDesk } from "@/components/public-market-desk";
import "./public-market.css";
import { deskMetadata } from "../../../lib/desk-seo.ts";

export const metadata: Metadata = deskMetadata("/desk");

export default function DeskPage() {
  return <PublicMarketDesk />;
}

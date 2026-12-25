import type { Metadata } from "next";
import { GemCryptoDesk } from "@/components/gem-crypto-desk";
import "./desk.css";

export const metadata: Metadata = {
  title: "GEM Crypto Desk — Unified online crypto platform",
  description: "Mitigate risk of losing, test and understand first, $10 start, genuine rebate benefit, security protocol maintained.",
};

export default function DeskPage() {
  return <main><GemCryptoDesk /></main>;
}

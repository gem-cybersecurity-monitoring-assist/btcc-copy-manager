import "../desk.css"; import "../market.css";
import { DeskAdmin } from "../../../components/desk-admin.tsx";
import { GemMarketShell } from "@/components/gem-market-shell";
import { DESK_ADMIN_METADATA } from "../../../../lib/desk-seo.ts";
export const metadata = DESK_ADMIN_METADATA;
export default function Page() { return <GemMarketShell active="/desk/profile"><p className="gm-eyebrow">Leonard only · unified Admin inside the same GEM app · gates default closed</p><DeskAdmin /></GemMarketShell>; }

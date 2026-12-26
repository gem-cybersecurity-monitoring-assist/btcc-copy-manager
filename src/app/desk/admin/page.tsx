import "../desk.css";
import { DeskAdmin } from "../../../components/desk-admin.tsx";
import { DESK_ADMIN_METADATA } from "../../../../lib/desk-seo.ts";
export const metadata = DESK_ADMIN_METADATA;
export default function Page() { return <main><DeskAdmin /></main>; }

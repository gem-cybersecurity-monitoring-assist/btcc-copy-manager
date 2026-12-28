"use client";
import { DESK_ERROR_MESSAGE } from "../../../lib/desk-resilience.ts";
import { RecoveryActions } from "@/components/app-recovery";
import type { AppError } from "@/lib/app-recovery";
import "./desk.css";
export default function DeskError({error,reset}:{error:AppError;reset:()=>void}){
  return <main className="desk" id="main-content"><section className="panel" role="alert">
    <h1>GEM Crypto Desk — safe stop</h1><p>{DESK_ERROR_MESSAGE}</p>
    <RecoveryActions error={error} reset={reset} label="Reload Desk" />
    <p><a href="/desk">Back to Desk home</a></p>
    <p>Official links only. Admins never DM first and never ask seed phrase, private key, password or OTP.</p>
  </section></main>;
}

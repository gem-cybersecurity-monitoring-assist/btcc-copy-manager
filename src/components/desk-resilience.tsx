"use client";
import { useEffect, useRef, useState } from "react";
import { adminSessionState, offlineMessage } from "../../lib/desk-resilience.ts";
export function DeskOfflineNotice(){
  const [online,setOnline]=useState(true);
  useEffect(()=>{ const sync=()=>setOnline(navigator.onLine); sync();
    window.addEventListener("online",sync); window.addEventListener("offline",sync);
    return ()=>{window.removeEventListener("online",sync);window.removeEventListener("offline",sync);}; },[]);
  if(online) return null;
  return <div className="offline-notice" role="alert">{offlineMessage(false)}</div>;
}
export function AdminSessionWarning(){
  const last=useRef(Date.now()); const [state,setState]=useState(()=>adminSessionState(last.current,Date.now()));
  useEffect(()=>{ const bump=()=>{last.current=Date.now();};
    const events=["pointerdown","keydown","touchstart"] as const;
    events.forEach(e=>window.addEventListener(e,bump,{passive:true}));
    const t=setInterval(()=>setState(adminSessionState(last.current,Date.now())),1000);
    return ()=>{events.forEach(e=>window.removeEventListener(e,bump));clearInterval(t);}; },[]);
  if(!state.warn && !state.expired) return null;
  return <div className="offline-notice" role="alert">{state.message}</div>;
}

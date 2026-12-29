"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { istDateString } from "@runtime/shared/domain";
const MODES = ["Guess the command","Predict the output","Spot the bug","Guess the tool","Speed check"];
type FirstResult = { date:string; score:number; correctCount:number };
export default function Home() {
  const [streak, setStreak] = useState(0);
  const [first, setFirst] = useState<FirstResult|null>(null);
  useEffect(()=>{ try{
    setStreak(Number(localStorage.getItem("runtime-streak") ?? 0));
    const raw = localStorage.getItem("runtime-first-result");
    if (raw) { const parsed = JSON.parse(raw); if (parsed?.date === istDateString()) setFirst(parsed); }
  }catch{} },[]);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-5">
      <header className="flex items-center justify-between">
        <span className="mono text-sm tracking-widest text-lime-300">RUNTIME</span>
        <span className="rounded-full border border-white/15 px-3 py-1 text-sm text-orange-300">🔥 {streak} day streak</span>
      </header>
      <section className={first ? "mt-6" : "mt-9"}>
        <h1 className={`${first ? "text-4xl" : "text-[42px] min-[380px]:text-5xl"} font-black leading-[1.02]`}>Prove you&apos;re not just vibecoding.</h1>
        <p className="mt-3 text-base text-white/70 min-[380px]:text-lg">Five dev puzzles. Under two minutes. New set every midnight IST.</p>
      </section>
      {first && (
        <section className="mt-6 rounded-2xl border border-lime-300/30 bg-lime-300/10 px-4 py-4">
          <p className="mono text-xs uppercase tracking-widest text-lime-300">Completed today</p>
          <p className="mt-1 text-2xl font-black">{first.score}<span className="text-base text-white/50">/1000 · {first.correctCount}/5 correct</span></p>
          <p className="mt-1 text-sm text-white/60">First run counts. Replays are practice and won&apos;t overwrite it.</p>
        </section>
      )}
      <Link href="/play" className="mt-7 flex min-h-14 min-[380px]:min-h-16 items-center justify-center rounded-2xl bg-lime-300 text-xl font-black text-black active:scale-[0.99]">{first ? "Practice Daily 5 →" : "Play Daily 5 →"}</Link>
      <section className="mt-6 space-y-2">
        {MODES.map((m,i)=>(
          <div key={m} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 min-[380px]:py-2.5">
            <span className="mono text-lime-300">{i+1}</span><span className="font-semibold">{m}</span>
          </div>))}
      </section>
      <p className="mt-auto pt-4 text-center text-sm text-white/40">Guest play. No account. Duels and leagues coming after the daily earns it.</p>
    </main>
  );
}

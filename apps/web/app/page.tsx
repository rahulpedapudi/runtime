"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
const MODES = ["Guess the command","Predict the output","Spot the bug","Guess the tool","Speed round"];
export default function Home() {
  const [streak, setStreak] = useState(0);
  useEffect(()=>{ try{ setStreak(Number(localStorage.getItem("runtime-streak") ?? 0)); }catch{} },[]);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-8">
      <header className="flex items-center justify-between">
        <span className="mono text-sm tracking-widest text-lime-300">RUNTIME</span>
        <span className="rounded-full border border-white/15 px-3 py-1 text-sm text-orange-300">🔥 {streak} day streak</span>
      </header>
      <section className="mt-16">
        <h1 className="text-5xl font-black leading-[1.02]">Prove you&apos;re not just vibecoding.</h1>
        <p className="mt-4 text-lg text-white/70">Five dev puzzles. Under two minutes. New set every midnight IST.</p>
      </section>
      <Link href="/play" className="mt-10 flex min-h-16 items-center justify-center rounded-2xl bg-lime-300 text-xl font-black text-black active:scale-[0.99]">Play Daily 5 →</Link>
      <section className="mt-10 space-y-2">
        {MODES.map((m,i)=>(
          <div key={m} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <span className="mono text-lime-300">{i+1}</span><span className="font-semibold">{m}</span>
          </div>))}
      </section>
      <p className="mt-auto pt-10 text-center text-sm text-white/40">Guest play. No account. Duels and leagues coming after the daily earns it.</p>
    </main>
  );
}

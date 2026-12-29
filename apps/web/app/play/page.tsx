"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { istDateString, nextStreak } from "@runtime/shared/domain";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
type Q = { id:string; mode:string; topic:string; difficulty:number; prompt:string; codeBlock?:string; options:string[] };
type Result = { score:number; maxScore:number; correctCount:number; totalTimeMs:number; grid:boolean[];
  results:{questionId:string;mode:string;correct:boolean;correctIndex:number;chosenIndex:number;explanation:string;points:number}[] };

export default function Play() {
  const [qs,setQs]=useState<Q[]>([]); const [date,setDate]=useState("");
  const [i,setI]=useState(0); const [answers,setAnswers]=useState<any[]>([]);
  const [result,setResult]=useState<Result|null>(null);
  const [error,setError]=useState(""); const [loading,setLoading]=useState(true);
  const [elapsed,setElapsed]=useState(0); const startRef=useRef(Date.now()); const qStartRef=useRef(Date.now());

  useEffect(()=>{ (async()=>{
    try{
      const r=await fetch(`${API}/api/daily`); if(!r.ok) throw new Error(String(r.status));
      const d=await r.json(); setQs(d.questions); setDate(d.date);
      startRef.current=Date.now(); qStartRef.current=Date.now();
    }catch{ setError("Runtime API is not reachable. Start it with npm run dev:api, then refresh."); }
    setLoading(false);
  })(); },[]);
  useEffect(()=>{ const t=setInterval(()=>setElapsed(Date.now()-startRef.current),250); return ()=>clearInterval(t); },[]);

  async function choose(idx:number){
    const q=qs[i]; const ans={questionId:q.id,chosenIndex:idx,timeMs:Date.now()-qStartRef.current,hintUsed:false};
    const next=[...answers,ans]; setAnswers(next);
    if(i+1<qs.length){ setI(i+1); qStartRef.current=Date.now(); return; }
    try{
      const r=await fetch(`${API}/api/submit`,{method:"POST",headers:{"content-type":"application/json"},
        body:JSON.stringify({date,answers:next})});
      if(!r.ok) throw new Error(String(r.status));
      const d=await r.json(); setResult(d);
      try{
        const today=istDateString(); const last=localStorage.getItem("runtime-last-played");
        const cur=Number(localStorage.getItem("runtime-streak") ?? 0);
        localStorage.setItem("runtime-streak",String(nextStreak(last,today,cur)));
        localStorage.setItem("runtime-last-played",today);
      }catch{}
    }catch{ setError("Could not submit. Check the API is running, then refresh to retry."); }
  }

  if(loading) return <main className="mx-auto max-w-md px-5 py-16"><p className="mono text-lime-300">Loading today&apos;s 5…</p></main>;
  if(error) return <main className="mx-auto max-w-md px-5 py-16"><h1 className="text-3xl font-black">API down, not you.</h1><p className="mt-3 text-white/70">{error}</p><Link className="mt-6 inline-block rounded-xl bg-lime-300 px-5 py-3 font-bold text-black" href="/">← Home</Link></main>;

  if(result) return (
    <main className="mx-auto w-full max-w-md px-5 py-8">
      <p className="mono text-sm tracking-widest text-lime-300">RUNTIME · {date}</p>
      <h1 className="mt-4 text-6xl font-black">{result.score}<span className="text-2xl text-white/40">/{result.maxScore}</span></h1>
      <p className="mt-2 text-white/70">{result.correctCount}/5 correct · {(result.totalTimeMs/1000).toFixed(1)}s</p>
      <div className="mt-5 flex gap-2">{result.grid.map((ok,k)=><span key={k} className={`h-10 flex-1 rounded-lg ${ok?"bg-lime-300":"bg-red-500/80"}`}/>)}</div>
      <section className="mt-8 space-y-3">
        {result.results.map((r,k)=>(
          <article key={r.questionId} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="mono text-xs uppercase tracking-widest text-white/50">{k+1} · {r.mode} · {r.correct?`+${r.points}`:"miss"}</p>
            <p className="mt-2 font-semibold">{qs[k]?.prompt}</p>
            <p className="mt-2 text-white/70">{r.explanation}</p>
          </article>))}
      </section>
      <Link href="/" className="mt-8 flex min-h-14 items-center justify-center rounded-2xl bg-lime-300 text-lg font-black text-black">Done — back home</Link>
      <p className="mt-4 text-center text-sm text-white/40">Share card + friend challenge land Day 2–3.</p>
    </main>);

  const q=qs[i];
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-8">
      <header className="flex items-center justify-between">
        <span className="mono text-sm text-white/60">{i+1} / {qs.length}</span>
        <span className="mono rounded-full border border-orange-300/30 px-3 py-1 text-orange-300">{(elapsed/1000).toFixed(1)}s</span>
      </header>
      <div className="mt-4 flex gap-2">{qs.map((_,k)=><span key={k} className={`h-2 flex-1 rounded-full ${k<=i?"bg-lime-300":"bg-white/15"}`}/>)}</div>
      <p className="mono mt-10 text-xs uppercase tracking-[0.2em] text-lime-300">{q.mode} · {q.topic}</p>
      <h1 className="mt-3 text-3xl font-black leading-tight">{q.prompt}</h1>
      {q.codeBlock && <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-black p-4 text-[15px] leading-relaxed text-lime-100">{q.codeBlock}</pre>}
      <section className="mt-8 space-y-3">
        {q.options.map((o,idx)=>(
          <button key={idx} onClick={()=>choose(idx)} className="mono flex min-h-16 w-full items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-left text-base font-semibold active:border-lime-300 active:bg-lime-300/10">
            <span className="text-lime-300">{["A","B","C","D"][idx]}</span>{o}
          </button>))}
      </section>
      <p className="mt-auto pt-8 text-center text-sm text-white/40">Tap an answer. No going back — like production.</p>
    </main>);
}

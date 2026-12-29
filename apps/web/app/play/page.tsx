"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { istDateString, nextStreak } from "@runtime/shared/domain";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const MODE_LABEL: Record<string,string> = { command:"Guess the command", output:"Predict the output", bug:"Spot the bug", tool:"Guess the tool", speed:"Speed check" };
type Q = { id:string; mode:string; topic:string; difficulty:number; prompt:string; codeBlock?:string; options:string[] };
type Feedback = { correct:boolean; correctIndex:number; chosenIndex:number; explanation:string; points:number };
type Result = { score:number; maxScore:number; correctCount:number; totalTimeMs:number; grid:boolean[];
  results:{questionId:string;mode:string;correct:boolean;correctIndex:number;chosenIndex:number;explanation:string;points:number}[] };
type FirstResult = { date:string; score:number; correctCount:number; grid:boolean[] };

function readFirst(today: string): FirstResult|null {
  try { const raw = localStorage.getItem("runtime-first-result"); if (!raw) return null;
    const parsed = JSON.parse(raw); return parsed?.date === today ? parsed : null; } catch { return null; }
}

export default function Play() {
  const [qs,setQs]=useState<Q[]>([]); const [date,setDate]=useState("");
  const [i,setI]=useState(0); const [answers,setAnswers]=useState<any[]>([]);
  const [feedback,setFeedback]=useState<Feedback|null>(null);
  const [locked,setLocked]=useState(false); const [submitting,setSubmitting]=useState(false);
  const [practice,setPractice]=useState(false); const [first,setFirst]=useState<FirstResult|null>(null);
  const [result,setResult]=useState<Result|null>(null);
  const [error,setError]=useState(""); const [checkError,setCheckError]=useState(""); const [loading,setLoading]=useState(true);
  const [elapsed,setElapsed]=useState(0); const startRef=useRef(Date.now()); const qStartRef=useRef(Date.now());
  const lockRef=useRef(false);

  useEffect(()=>{ (async()=>{
    try{
      const r=await fetch(`${API}/api/daily`); if(!r.ok) throw new Error(String(r.status));
      const d=await r.json(); setQs(d.questions); setDate(d.date);
      const f=readFirst(d.date); setFirst(f); setPractice(Boolean(f));
      startRef.current=Date.now(); qStartRef.current=Date.now();
    }catch{ setError("Runtime API is not reachable. Start it with npm run dev:api, then refresh."); }
    setLoading(false);
  })(); },[]);
  useEffect(()=>{ const t=setInterval(()=>setElapsed(Date.now()-startRef.current),250); return ()=>clearInterval(t); },[]);

  async function choose(idx:number){
    if (lockRef.current || feedback || submitting) return; // double-tap lock
    lockRef.current=true; setLocked(true); setCheckError("");
    const q=qs[i]; const ans={questionId:q.id,chosenIndex:idx,timeMs:Date.now()-qStartRef.current,hintUsed:false};
    try{
      const r=await fetch(`${API}/api/check`,{method:"POST",headers:{"content-type":"application/json"},
        body:JSON.stringify({date,...ans})});
      if(!r.ok) throw new Error(String(r.status));
      const d=await r.json();
      setAnswers(prev=>[...prev,ans]);
      setFeedback({correct:d.correct,correctIndex:d.correctIndex,chosenIndex:d.chosenIndex,explanation:d.explanation,points:d.points});
    }catch{
      setCheckError("Could not check that answer. Tap again to retry.");
      lockRef.current=false; setLocked(false);
    }
  }

  async function next(){
    if (!feedback || submitting) return;
    if (i+1<qs.length){
      setI(i+1); setFeedback(null); lockRef.current=false; setLocked(false); qStartRef.current=Date.now(); return;
    }
    setSubmitting(true);
    try{
      const r=await fetch(`${API}/api/submit`,{method:"POST",headers:{"content-type":"application/json"},
        body:JSON.stringify({date,answers})});
      if(!r.ok) throw new Error(String(r.status));
      const d=await r.json(); setResult(d);
      if (!practice) {
        try{
          const today=istDateString(); const last=localStorage.getItem("runtime-last-played");
          const cur=Number(localStorage.getItem("runtime-streak") ?? 0);
          localStorage.setItem("runtime-streak",String(nextStreak(last,today,cur)));
          localStorage.setItem("runtime-last-played",today);
          const firstResult:FirstResult={date:today,score:d.score,correctCount:d.correctCount,grid:d.grid};
          localStorage.setItem("runtime-first-result",JSON.stringify(firstResult));
          setFirst(firstResult);
        }catch{}
      }
    }catch{ setError("Could not submit. Check the API is running, then refresh to retry."); }
    setSubmitting(false);
  }

  if(loading) return <main className="mx-auto max-w-md px-5 py-16"><p className="mono text-lime-300">Loading today&apos;s 5…</p></main>;
  if(error) return <main className="mx-auto max-w-md px-5 py-16"><h1 className="text-3xl font-black">API down, not you.</h1><p className="mt-3 text-white/70">{error}</p><Link className="mt-6 inline-block rounded-xl bg-lime-300 px-5 py-3 font-bold text-black" href="/">← Home</Link></main>;

  if(result) return (
    <main className="mx-auto w-full max-w-md px-5 py-8">
      <p className="mono text-sm tracking-widest text-lime-300">RUNTIME · {date}{practice ? " · PRACTICE" : ""}</p>
      <h1 className="mt-4 text-6xl font-black">{result.score}<span className="text-2xl text-white/40">/{result.maxScore}</span></h1>
      <p className="mt-2 text-white/70">{result.correctCount}/5 correct · {(result.totalTimeMs/1000).toFixed(1)}s</p>
      {practice && first && <p className="mt-2 text-sm text-orange-300">Practice run — your first score today ({first.score}) still counts.</p>}
      <div className="mt-5 flex gap-2">{result.grid.map((ok,k)=><span key={k} className={`h-10 flex-1 rounded-lg ${ok?"bg-lime-300":"bg-red-500/80"}`}/>)}</div>
      <section className="mt-8 space-y-3">
        {result.results.map((r,k)=>(
          <article key={r.questionId} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="mono text-xs uppercase tracking-widest text-white/50">{k+1} · {MODE_LABEL[r.mode] ?? r.mode} · {r.correct?`+${r.points}`:"miss"}</p>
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
        <span className="mono text-sm text-white/60">{i+1} / {qs.length}{practice ? " · PRACTICE" : ""}</span>
        <span className="mono rounded-full border border-orange-300/30 px-3 py-1 text-orange-300">{(elapsed/1000).toFixed(1)}s</span>
      </header>
      {practice && first && <p className="mt-3 rounded-xl border border-orange-300/30 bg-orange-300/10 px-3 py-2 text-sm text-orange-200">Completed today with {first.score}. This replay is practice.</p>}
      <div className="mt-4 flex gap-2">{qs.map((_,k)=><span key={k} className={`h-2 flex-1 rounded-full ${k<=i?"bg-lime-300":"bg-white/15"}`}/>)}</div>
      <p className="mono mt-10 text-xs uppercase tracking-[0.2em] text-lime-300">{MODE_LABEL[q.mode] ?? q.mode} · {q.topic}</p>
      <h1 className="mt-3 text-3xl font-black leading-tight">{q.prompt}</h1>
      {q.codeBlock && <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-black p-4 text-[15px] leading-relaxed text-lime-100">{q.codeBlock}</pre>}
      <section className="mt-8 space-y-3">
        {q.options.map((o,idx)=>{
          const isCorrect = feedback?.correctIndex===idx;
          const isChosenWrong = feedback && feedback.chosenIndex===idx && !feedback.correct;
          const cls = feedback
            ? isCorrect ? "border-lime-300 bg-lime-300/20 text-lime-100"
              : isChosenWrong ? "border-red-400 bg-red-500/20 text-red-100"
              : "border-white/10 bg-white/[0.03] text-white/40"
            : "border-white/12 bg-white/[0.05] active:border-lime-300 active:bg-lime-300/10";
          return (
          <button key={idx} disabled={locked || Boolean(feedback)} onClick={()=>choose(idx)} className={`mono flex min-h-16 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-base font-semibold ${cls}`}>
            <span className="text-lime-300">{["A","B","C","D"][idx]}</span>{o}
            {feedback && isCorrect && <span className="ml-auto">✓</span>}
            {feedback && isChosenWrong && <span className="ml-auto">✗</span>}
          </button>);})}
      </section>
      {checkError && <p className="mt-4 text-sm text-red-300">{checkError}</p>}
      {feedback ? (
        <section className={`mt-6 rounded-2xl border p-4 ${feedback.correct ? "border-lime-300/40 bg-lime-300/10" : "border-red-400/40 bg-red-500/10"}`}>
          <p className="font-black">{feedback.correct ? `Correct · +${feedback.points}` : "Miss"}</p>
          <p className="mt-1 text-white/75">{feedback.explanation}</p>
          <button disabled={submitting} onClick={next} className="mt-4 flex min-h-14 w-full items-center justify-center rounded-2xl bg-lime-300 text-lg font-black text-black disabled:opacity-60">
            {submitting ? "Scoring…" : i+1<qs.length ? "Next →" : "See result →"}
          </button>
        </section>
      ) : (
        <p className="mt-auto pt-8 text-center text-sm text-white/40">Tap an answer. No going back — like production.</p>
      )}
    </main>);
}

import type { Answer, Question } from "./schemas.js";
export function istDateString(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).format(now);
}
export function nextIstMidnightIso(now = new Date()): string {
  const ist = istDateString(now);
  const [y,m,d] = ist.split("-").map(Number);
  // Midnight IST next day = 18:30 UTC on the IST date.
  return new Date(Date.UTC(y, m-1, d, 18, 30, 0)).toISOString();
}
export function dailySetIndex(date: string, setCount: number): number {
  const days = Math.floor(Date.parse(date + "T00:00:00Z") / 86400000);
  return ((days % setCount) + setCount) % setCount;
}
export function scoreAnswer(correct: boolean, timeMs: number, hintUsed = false): number {
  if (!correct) return 0;
  const speed = Math.max(0, Math.round(60 * (1 - Math.min(timeMs, 30000) / 30000)));
  return 120 + speed + (hintUsed ? 0 : 20);
}
export function scoreSubmission(questions: Question[], answers: Answer[]) {
  const byId = new Map(questions.map(q => [q.id, q]));
  const results = answers.map(a => {
    const q = byId.get(a.questionId);
    if (!q) throw new Error(`unknown question ${a.questionId}`);
    const correct = a.chosenIndex === q.correctIndex;
    return { questionId: q.id, mode: q.mode, chosenIndex: a.chosenIndex, correctIndex: q.correctIndex,
      correct, explanation: q.explanation, points: scoreAnswer(correct, a.timeMs, a.hintUsed), timeMs: a.timeMs };
  });
  return { score: results.reduce((s,r)=>s+r.points,0), maxScore: 1000,
    correctCount: results.filter(r=>r.correct).length,
    totalTimeMs: results.reduce((s,r)=>s+r.timeMs,0),
    grid: results.map(r=>r.correct), results };
}
export function nextStreak(lastPlayedDate: string | null, today: string, current: number): number {
  if (!lastPlayedDate) return 1;
  if (lastPlayedDate === today) return Math.max(current, 1);
  const diff = Math.round((Date.parse(today+"T00:00:00Z") - Date.parse(lastPlayedDate+"T00:00:00Z"))/86400000);
  return diff === 1 ? current + 1 : 1;
}

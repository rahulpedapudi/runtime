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
export function isTodayIst(date: string, now = new Date()): boolean {
  return date === istDateString(now);
}
// Deterministic seeded shuffle: same date+question always yields same option order,
// so daily/check/submit agree without storing state. FNV-1a seed + mulberry32 PRNG.
function seedFromString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** order[shuffledPosition] = originalIndex. correctIndex is in shuffled space. */
export function shuffleOptions(question: Question, date: string): { options: string[]; correctIndex: number; order: number[] } {
  const rand = mulberry32(seedFromString(`${date}:${question.id}`));
  const order = question.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { options: order.map(i => question.options[i]), correctIndex: order.indexOf(question.correctIndex), order };
}
export function shuffledQuestion(question: Question, date: string): Question {
  const s = shuffleOptions(question, date);
  return { ...question, options: s.options, correctIndex: s.correctIndex };
}
export function checkAnswer(question: Question, date: string, chosenIndex: number, timeMs: number) {
  const q = shuffledQuestion(question, date);
  const correct = chosenIndex === q.correctIndex;
  return { questionId: q.id, mode: q.mode, chosenIndex, correctIndex: q.correctIndex, correct,
    explanation: q.explanation, points: scoreAnswer(correct, timeMs), timeMs };
}
// hintUsed is deprecated/ignored: no hint UI exists, so scoring must not promise a no-hint bonus.
// Correct = 140 base + up to 60 speed = 200 max per question, 1000 max daily.
export function scoreAnswer(correct: boolean, timeMs: number, _hintUsed = false): number {
  if (!correct) return 0;
  const speed = Math.max(0, Math.round(60 * (1 - Math.min(timeMs, 30000) / 30000)));
  return 140 + speed;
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

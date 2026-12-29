import { checkAnswer, dailySetIndex, isTodayIst, istDateString, nextIstMidnightIso, scoreSubmission, shuffledQuestion } from "./domain.js";
import { DAILY_SETS, QUESTIONS } from "./questions.js";
import { CheckRequestSchema, SubmitRequestSchema, type Question } from "./schemas.js";

/**
 * Server-only daily game service: the single implementation behind both the
 * Express API (apps/api, future live duels) and the Next.js route handlers
 * (apps/web/app/api/*, single Vercel deployment). Never import this module
 * from client code — it pulls in the question bank with correct answers.
 * The web client imports only `@runtime/shared/domain`.
 */
export type ServiceResult = { status: number; body: Record<string, unknown> };

const byId = new Map(QUESTIONS.map(q => [q.id, q]));
const dateRe = /^\d{4}-\d{2}-\d{2}$/;

function setForDate(date: string): Question[] {
  const ids = DAILY_SETS[dailySetIndex(date, DAILY_SETS.length)];
  return ids.map(id => byId.get(id)!);
}

// Today-only (IST): no previewing tomorrow's set or replaying past sets via date param.
function requireToday(date: string, now: Date): ServiceResult | null {
  if (!dateRe.test(date) || Number.isNaN(Date.parse(date)))
    return { status: 400, body: { error: "date must be YYYY-MM-DD" } };
  if (!isTodayIst(date, now))
    return { status: 400, body: { error: "only today's IST daily is available", today: istDateString(now) } };
  return null;
}

export function health(): ServiceResult {
  return { status: 200, body: { ok: true, service: "runtime-api", sets: DAILY_SETS.length, questions: QUESTIONS.length } };
}

export function getDaily(dateParam?: string | null, now = new Date()): ServiceResult {
  const date = dateParam ?? istDateString(now);
  const rejected = requireToday(date, now);
  if (rejected) return rejected;
  const questions = setForDate(date).map(q => {
    const { correctIndex, explanation, trap, ...pub } = shuffledQuestion(q, date);
    return pub;
  });
  return {
    status: 200,
    body: { date, setIndex: dailySetIndex(date, DAILY_SETS.length), resetAt: nextIstMidnightIso(now), questions },
  };
}

export function checkDaily(payload: unknown, now = new Date()): ServiceResult {
  const parsed = CheckRequestSchema.safeParse(payload);
  if (!parsed.success)
    return { status: 400, body: { error: "invalid check payload", issues: parsed.error.issues.map(i => i.message) } };
  const { date, questionId, chosenIndex, timeMs } = parsed.data;
  const rejected = requireToday(date, now);
  if (rejected) return rejected;
  const question = setForDate(date).find(q => q.id === questionId);
  if (!question) return { status: 400, body: { error: "question is not in today's set" } };
  return { status: 200, body: { date, ...checkAnswer(question, date, chosenIndex, timeMs) } };
}

export function submitDaily(payload: unknown, now = new Date()): ServiceResult {
  const parsed = SubmitRequestSchema.safeParse(payload);
  if (!parsed.success)
    return { status: 400, body: { error: "invalid submit payload", issues: parsed.error.issues.map(i => i.message) } };
  const { date, answers } = parsed.data;
  const rejected = requireToday(date, now);
  if (rejected) return rejected;
  const questions = setForDate(date).map(q => shuffledQuestion(q, date));
  const expected = new Set(questions.map(q => q.id));
  if (new Set(answers.map(a => a.questionId)).size !== 5 || answers.some(a => !expected.has(a.questionId)))
    return { status: 400, body: { error: "answers must match today's 5 questions exactly once" } };
  const ordered = questions.map(q => answers.find(a => a.questionId === q.id)!);
  return { status: 200, body: { date, ...scoreSubmission(questions, ordered) } };
}

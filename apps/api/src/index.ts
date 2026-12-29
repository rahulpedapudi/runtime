import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { CheckRequestSchema, DAILY_SETS, QUESTIONS, SubmitRequestSchema, checkAnswer, dailySetIndex, isTodayIst, istDateString, nextIstMidnightIso, scoreSubmission, shuffledQuestion } from "@runtime/shared";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";
app.use(cors({ origin: webOrigin }));
app.use(express.json({ limit: "64kb" }));

const byId = new Map(QUESTIONS.map(q => [q.id, q]));
function setForDate(date: string) {
  const ids = DAILY_SETS[dailySetIndex(date, DAILY_SETS.length)];
  return ids.map(id => byId.get(id)!);
}
const dateRe = /^\d{4}-\d{2}-\d{2}$/;
// Today-only (IST): no previewing tomorrow's set or replaying past sets via date param.
function requireToday(res: express.Response, date: string): boolean {
  if (!dateRe.test(date) || Number.isNaN(Date.parse(date))) { res.status(400).json({ error: "date must be YYYY-MM-DD" }); return false; }
  if (!isTodayIst(date)) { res.status(400).json({ error: "only today's IST daily is available", today: istDateString() }); return false; }
  return true;
}

app.get("/health", (_req, res) => res.json({ ok: true, service: "runtime-api", socketReady: true, sets: DAILY_SETS.length, questions: QUESTIONS.length }));

app.get("/api/daily", (req, res) => {
  const date = typeof req.query.date === "string" ? req.query.date : istDateString();
  if (!requireToday(res, date)) return;
  const questions = setForDate(date).map(q => {
    const { correctIndex, explanation, trap, ...pub } = shuffledQuestion(q, date);
    return pub;
  });
  res.json({ date, setIndex: dailySetIndex(date, DAILY_SETS.length), resetAt: nextIstMidnightIso(), questions });
});

app.post("/api/check", (req, res) => {
  const parsed = CheckRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid check payload", issues: parsed.error.issues.map(i => i.message) });
  const { date, questionId, chosenIndex, timeMs } = parsed.data;
  if (!requireToday(res, date)) return;
  const question = setForDate(date).find(q => q.id === questionId);
  if (!question) return res.status(400).json({ error: "question is not in today's set" });
  res.json({ date, ...checkAnswer(question, date, chosenIndex, timeMs) });
});

app.post("/api/submit", (req, res) => {
  const parsed = SubmitRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid submit payload", issues: parsed.error.issues.map(i => i.message) });
  const { date, answers } = parsed.data;
  if (!requireToday(res, date)) return;
  const questions = setForDate(date).map(q => shuffledQuestion(q, date));
  const expected = new Set(questions.map(q => q.id));
  if (new Set(answers.map(a => a.questionId)).size !== 5 || answers.some(a => !expected.has(a.questionId)))
    return res.status(400).json({ error: "answers must match today's 5 questions exactly once" });
  const ordered = questions.map(q => answers.find(a => a.questionId === q.id)!);
  res.json({ date, ...scoreSubmission(questions, ordered) });
});

app.use((_req, res) => res.status(404).json({ error: "not found" }));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err); res.status(500).json({ error: "internal error" });
});

const server = createServer(app);
const io = new Server(server, { cors: { origin: webOrigin } });
io.on("connection", socket => socket.emit("hello", { service: "runtime-api" }));
server.listen(port, () => console.log(`runtime-api listening on http://localhost:${port}`));

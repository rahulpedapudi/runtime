import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { DAILY_SETS, QUESTIONS, SubmitRequestSchema, dailySetIndex, istDateString, nextIstMidnightIso, scoreSubmission } from "@runtime/shared";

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

app.get("/health", (_req, res) => res.json({ ok: true, service: "runtime-api", socketReady: true, sets: DAILY_SETS.length, questions: QUESTIONS.length }));

app.get("/api/daily", (req, res) => {
  const date = typeof req.query.date === "string" ? req.query.date : istDateString();
  if (!dateRe.test(date) || Number.isNaN(Date.parse(date))) return res.status(400).json({ error: "date must be YYYY-MM-DD" });
  const questions = setForDate(date).map(({ correctIndex, explanation, trap, ...pub }) => pub);
  res.json({ date, setIndex: dailySetIndex(date, DAILY_SETS.length), resetAt: nextIstMidnightIso(), questions });
});

app.post("/api/submit", (req, res) => {
  const parsed = SubmitRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid submit payload", issues: parsed.error.issues.map(i=>i.message) });
  const { date, answers } = parsed.data;
  const questions = setForDate(date);
  const expected = new Set(questions.map(q=>q.id));
  if (new Set(answers.map(a=>a.questionId)).size !== 5 || answers.some(a=>!expected.has(a.questionId)))
    return res.status(400).json({ error: "answers must match today's 5 questions exactly once" });
  // Keep question order for grid regardless of answer order.
  const ordered = questions.map(q => answers.find(a=>a.questionId===q.id)!);
  res.json({ date, ...scoreSubmission(questions, ordered) });
});

app.use((_req, res) => res.status(404).json({ error: "not found" }));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err); res.status(500).json({ error: "internal error" });
});

const server = createServer(app);
// Socket.io-ready stub: live duels are V1, no duel events Day 1.
const io = new Server(server, { cors: { origin: webOrigin } });
io.on("connection", socket => socket.emit("hello", { service: "runtime-api" }));

server.listen(port, () => console.log(`runtime-api listening on http://localhost:${port}`));

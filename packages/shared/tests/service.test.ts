import { describe, expect, it } from "vitest";
import { dailySetIndex, shuffledQuestion } from "../src/domain";
import { DAILY_SETS, QUESTIONS } from "../src/questions";
import { checkDaily, getDaily, submitDaily } from "../src/service";

// Fixed clock: 10:00 UTC = 15:30 IST on 2026-12-29.
const now = new Date("2026-12-29T10:00:00Z");
const today = "2026-12-29";
const byId = new Map(QUESTIONS.map(q => [q.id, q]));
const todaysQuestions = DAILY_SETS[dailySetIndex(today, DAILY_SETS.length)].map(id => byId.get(id)!);
const perfectAnswers = todaysQuestions.map(q => ({
  questionId: q.id,
  chosenIndex: shuffledQuestion(q, today).correctIndex,
  timeMs: 0,
  hintUsed: false,
}));

describe("daily service (shared by Express and Next routes)", () => {
  it("daily returns 5 public questions with no answer leakage", () => {
    const res = getDaily(null, now);
    expect(res.status).toBe(200);
    expect(res.body.date).toBe(today);
    const questions = res.body.questions as Record<string, unknown>[];
    expect(questions).toHaveLength(5);
    for (const q of questions) {
      expect(q).not.toHaveProperty("correctIndex");
      expect(q).not.toHaveProperty("explanation");
      expect(q).not.toHaveProperty("trap");
    }
  });
  it("rejects non-today dates on daily/check/submit", () => {
    expect(getDaily("2026-12-30", now).status).toBe(400);
    expect(checkDaily({ date: "2026-12-28", questionId: todaysQuestions[0].id, chosenIndex: 0, timeMs: 0 }, now).status).toBe(400);
    expect(submitDaily({ date: "2026-12-30", answers: perfectAnswers }, now).status).toBe(400);
  });
  it("check reveals correctness for a question in today's set only", () => {
    const first = perfectAnswers[0];
    const res = checkDaily({ date: today, questionId: first.questionId, chosenIndex: first.chosenIndex, timeMs: 0 }, now);
    expect(res.status).toBe(200);
    expect(res.body.correct).toBe(true);
    expect(res.body.points).toBe(200);
    const outsider = QUESTIONS.find(q => !todaysQuestions.includes(q))!;
    expect(checkDaily({ date: today, questionId: outsider.id, chosenIndex: 0, timeMs: 0 }, now).status).toBe(400);
  });
  it("submit recomputes a perfect run as 1000", () => {
    const res = submitDaily({ date: today, answers: perfectAnswers }, now);
    expect(res.status).toBe(200);
    expect(res.body.score).toBe(1000);
    expect(res.body.correctCount).toBe(5);
  });
  it("rejects invalid payloads", () => {
    expect(checkDaily(null, now).status).toBe(400);
    expect(submitDaily({ date: today, answers: [] }, now).status).toBe(400);
  });
});

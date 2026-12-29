import { describe, expect, it } from "vitest";
import { checkAnswer, dailySetIndex, isTodayIst, istDateString, nextStreak, scoreAnswer, scoreSubmission, shuffleOptions, shuffledQuestion } from "../src/domain";
import { DAILY_SETS, QUESTIONS } from "../src/questions";
import { QuestionSchema } from "../src/schemas";

describe("question bank", () => {
  it("has 7 sets of 5, one of each mode", () => {
    expect(DAILY_SETS).toHaveLength(7);
    const byId = new Map(QUESTIONS.map(q=>[q.id,q]));
    expect(byId.size).toBe(35);
    for (const set of DAILY_SETS) {
      expect(set).toHaveLength(5);
      expect(set.map(id=>byId.get(id)?.mode)).toEqual(["command","output","bug","tool","speed"]);
    }
  });
  it("every question passes schema", () => {
    for (const q of QUESTIONS) expect(() => QuestionSchema.parse(q)).not.toThrow();
  });
});
describe("scoring", () => {
  it("fast correct scores max 200", () => expect(scoreAnswer(true,0)).toBe(200));
  it("slow correct loses speed bonus", () => expect(scoreAnswer(true,30000)).toBe(140));
  it("deprecated hintUsed does not change score (no hint UI)", () => expect(scoreAnswer(true,0,true)).toBe(200));
  it("wrong scores 0", () => expect(scoreAnswer(false,0,false)).toBe(0));
  it("submission recomputes total and grid", () => {
    const qs = QUESTIONS.slice(0,5);
    const out = scoreSubmission(qs, qs.map(q=>({questionId:q.id,chosenIndex:q.correctIndex,timeMs:0,hintUsed:false})));
    expect(out.score).toBe(1000); expect(out.grid).toEqual([true,true,true,true,true]);
  });
});
describe("daily IST", () => {
  it("uses Asia/Kolkata date", () => {
    // 19:00 UTC = 00:30 IST next day
    expect(istDateString(new Date("2026-12-29T19:00:00Z"))).toBe("2026-12-30");
    expect(istDateString(new Date("2026-12-29T10:00:00Z"))).toBe("2026-12-29");
  });
  it("set index is stable and wraps", () => {
    expect(dailySetIndex("2026-12-29",7)).toBe(dailySetIndex("2026-12-29",7));
    expect(dailySetIndex("2027-01-05",7)).toBe(dailySetIndex("2026-12-29",7));
  });
});
describe("streak", () => {
  it("increments on consecutive day, resets after gap", () => {
    expect(nextStreak("2026-12-28","2026-12-29",3)).toBe(4);
    expect(nextStreak("2026-12-20","2026-12-29",3)).toBe(1);
    expect(nextStreak("2026-12-29","2026-12-29",3)).toBe(3);
    expect(nextStreak(null,"2026-12-29",0)).toBe(1);
  });
});

describe("option shuffle (Day 1.5)", () => {
  it("is deterministic per date+question and preserves correct option text", () => {
    for (const q of QUESTIONS) {
      const a = shuffleOptions(q, "2026-12-29");
      const b = shuffleOptions(q, "2026-12-29");
      expect(a).toEqual(b);
      expect([...a.options].sort()).toEqual([...q.options].sort());
      expect(a.options[a.correctIndex]).toBe(q.options[q.correctIndex]);
      expect(shuffledQuestion(q, "2026-12-29").options[a.correctIndex]).toBe(q.options[q.correctIndex]);
    }
  });
  it("correct position is not B-biased over a sample range", () => {
    const counts = [0,0,0,0];
    // 60 consecutive dates x all 35 questions = 2100 shuffles
    for (let d = 0; d < 60; d++) {
      const date = new Date(Date.UTC(2026, 11, 29 + d)).toISOString().slice(0,10);
      for (const q of QUESTIONS) counts[shuffleOptions(q, date).correctIndex]++;
    }
    const total = counts.reduce((s,c)=>s+c,0);
    for (const c of counts) { expect(c/total).toBeGreaterThan(0.18); expect(c/total).toBeLessThan(0.32); }
  });
  it("checkAnswer agrees with shuffled correctIndex and points preview", () => {
    const q = QUESTIONS[0]; const date = "2026-12-29";
    const s = shuffleOptions(q, date);
    const right = checkAnswer(q, date, s.correctIndex, 0);
    expect(right.correct).toBe(true); expect(right.points).toBe(200); expect(right.correctIndex).toBe(s.correctIndex);
    const wrongIdx = (s.correctIndex + 1) % 4;
    const wrong = checkAnswer(q, date, wrongIdx, 0);
    expect(wrong.correct).toBe(false); expect(wrong.points).toBe(0); expect(wrong.explanation).toBe(q.explanation);
  });
});
describe("today-only IST", () => {
  it("accepts only today's IST date", () => {
    const now = new Date("2026-12-29T10:00:00Z"); // 15:30 IST
    expect(isTodayIst("2026-12-29", now)).toBe(true);
    expect(isTodayIst("2026-12-30", now)).toBe(false);
    expect(isTodayIst("2026-12-28", now)).toBe(false);
  });
});

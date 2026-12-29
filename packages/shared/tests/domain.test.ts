import { describe, expect, it } from "vitest";
import { dailySetIndex, istDateString, nextStreak, scoreAnswer, scoreSubmission } from "../src/domain";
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
  it("fast correct with no hint scores max 200", () => expect(scoreAnswer(true,0,false)).toBe(200));
  it("slow correct loses speed bonus", () => expect(scoreAnswer(true,30000,false)).toBe(140));
  it("hint loses no-hint bonus", () => expect(scoreAnswer(true,0,true)).toBe(180));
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

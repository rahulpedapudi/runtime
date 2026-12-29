import { z } from "zod";
export const ModeSchema = z.enum(["command","output","bug","tool","speed"]);
export type Mode = z.infer<typeof ModeSchema>;
export const QuestionSchema = z.object({
  id: z.string().min(1), mode: ModeSchema, topic: z.string().min(1),
  difficulty: z.number().int().min(1).max(3),
  prompt: z.string().min(1), codeBlock: z.string().optional(),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1), trap: z.string().min(1),
}).refine(q => new Set(q.options).size === 4, { message: "options must be unique" });
export type Question = z.infer<typeof QuestionSchema>;
export type PublicQuestion = Omit<Question, "correctIndex" | "explanation" | "trap">;
export const AnswerSchema = z.object({
  questionId: z.string().min(1),
  chosenIndex: z.number().int().min(0).max(3),
  timeMs: z.number().int().min(0).max(600000),
  hintUsed: z.boolean().default(false),
});
export type Answer = z.infer<typeof AnswerSchema>;
export const SubmitRequestSchema = z.object({
  guestId: z.string().min(1).max(100).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  answers: z.array(AnswerSchema).length(5),
});
export type SubmitRequest = z.infer<typeof SubmitRequestSchema>;
export const CheckRequestSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  questionId: z.string().min(1),
  chosenIndex: z.number().int().min(0).max(3),
  timeMs: z.number().int().min(0).max(600000),
  hintUsed: z.boolean().default(false),
});
export type CheckRequest = z.infer<typeof CheckRequestSchema>;

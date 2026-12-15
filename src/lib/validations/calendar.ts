import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const calendarPlanCreateSchema = z.object({
  outfitId: z.string().trim().min(1, "Select an outfit."),
  scheduledDate: z
    .string()
    .regex(ISO_DATE_REGEX, "Date must be in YYYY-MM-DD format."),
  eventName: z
    .string()
    .trim()
    .min(2, "Enter an event or day label.")
    .max(100),
  status: z.enum(["planned", "worn", "skipped", "changed"]).default("planned"),
});

export const calendarPlanUpdateSchema = z.object({
  id: z.string().trim().min(1),
  scheduledDate: z.string().regex(ISO_DATE_REGEX).optional(),
  eventName: z.string().trim().min(2).max(100).optional(),
  status: z.enum(["planned", "worn", "skipped", "changed"]).optional(),
});

export const historyLogSchema = z.object({
  outfitId: z.string().trim().min(1, "Select an outfit to record."),
  wornAt: z.string().datetime().optional(),
  notes: z.string().trim().max(300).nullable().optional(),
});

export type CalendarPlanCreateInput = z.infer<typeof calendarPlanCreateSchema>;
export type CalendarPlanUpdateInput = z.infer<typeof calendarPlanUpdateSchema>;
export type HistoryLogInput = z.infer<typeof historyLogSchema>;

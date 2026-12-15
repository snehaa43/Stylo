import { z } from "zod";

export const chatSendSchema = z.object({
  sessionId: z.string().trim().min(1).max(100).optional(),
  title: z.string().trim().min(2).max(100).optional(),
  message: z
    .string()
    .trim()
    .min(1, "Type a styling question.")
    .max(1000, "Message must be 1000 characters or fewer."),
});

export type ChatSendInput = z.infer<typeof chatSendSchema>;

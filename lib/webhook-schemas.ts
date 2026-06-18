import { z } from "zod";

export const corsairWebhookEventSchema = z.object({
  id: z.string().min(1),
  plugin: z.string().min(1),
  type: z.string().min(1),
  tenantId: z.string().min(1),
  data: z
    .object({
      from: z.string().optional(),
      subject: z.string().optional(),
      body: z.string().optional(),
      snippet: z.string().optional(),
      summary: z.string().optional(),
      start: z.object({ dateTime: z.string().optional(), date: z.string().optional() }).optional(),
      end: z.object({ dateTime: z.string().optional(), date: z.string().optional() }).optional(),
      attendees: z.array(z.object({ email: z.string() })).optional(),
      description: z.string().optional(),
      title: z.string().optional(),
      transcript: z.string().optional(),
      participants: z.array(z.string()).optional(),
      channel: z.string().optional(),
      text: z.string().optional(),
      user: z.string().optional(),
      labelIds: z.array(z.string()).optional(),
      threadId: z.string().optional(),
      messageId: z.string().optional(),
      meetingId: z.string().optional(),
      transcriptId: z.string().optional(),
    })
    .optional(),
});

export type CorsairWebhookEvent = z.infer<typeof corsairWebhookEventSchema>;

export const pubSubWebhookSchema = z.object({
  message: z
    .object({
      data: z.string(),
      messageId: z.string(),
      publishTime: z.string().optional(),
    })
    .optional(),
  subscription: z.string().optional(),
});

export type TriagePriority = "urgent" | "newsletter" | "spam" | "action_required" | "primary";

export const triagePrioritySchema = z.enum([
  "urgent",
  "newsletter",
  "spam",
  "action_required",
  "primary",
]);

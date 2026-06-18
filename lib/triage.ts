import OpenAI from "openai";
import type { TriagePriority } from "./webhook-schemas";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const JUNK_PATTERNS = [
  /noreply/i,
  /no-reply/i,
  /newsletter/i,
  /notifications?@/i,
  /marketing@/i,
];

/** Fast heuristic triage before LLM (cheap path). */
export function heuristicTriage(from: string, subject: string, snippet: string): TriagePriority | null {
  const combined = `${from} ${subject} ${snippet}`.toLowerCase();

  if (combined.includes("unsubscribe") || JUNK_PATTERNS.some((p) => p.test(from))) {
    return "newsletter";
  }
  if (/urgent|asap|immediate|critical|deadline today/i.test(combined)) {
    return "urgent";
  }
  if (/action required|please respond|waiting for your|needs your approval/i.test(combined)) {
    return "action_required";
  }
  return null;
}

/** LLM triage for borderline emails (background job). */
export async function classifyEmailTriage(
  from: string,
  subject: string,
  snippet: string
): Promise<TriagePriority> {
  const heuristic = heuristicTriage(from, subject, snippet);
  if (heuristic) return heuristic;

  if (!openai) return "primary";

  try {
    const res = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0,
      max_tokens: 20,
      messages: [
        {
          role: "system",
          content:
            'Classify this email into exactly one: urgent, newsletter, spam, action_required, primary. Reply with only the label.',
        },
        {
          role: "user",
          content: `From: ${from}\nSubject: ${subject}\nPreview: ${snippet.slice(0, 300)}`,
        },
      ],
    });

    const label = (res.choices[0]?.message?.content || "primary").trim().toLowerCase();
    if (
      label === "urgent" ||
      label === "newsletter" ||
      label === "spam" ||
      label === "action_required" ||
      label === "primary"
    ) {
      return label;
    }
    return "primary";
  } catch {
    return "primary";
  }
}

export type EmailDraftAction = {
  type: "email_draft";
  draftId: string;
  to: string;
  subject: string;
  body: string;
};

export type CalendarEventAction = {
  type: "calendar_event";
  summary: string;
  startTime: string;
  endTime: string;
  attendees?: string[];
  location?: string;
};

export type ZoomMeetingAction = {
  type: "zoom_meeting";
  topic: string;
  startTime: string;
  duration: number;
  agenda?: string;
};

export type ReminderAction = {
  type: "reminder";
  text: string;
  remindAt: string;
};

export type AgentAction =
  | EmailDraftAction
  | CalendarEventAction
  | ZoomMeetingAction
  | ReminderAction;

export type AgentActionResult = {
  success: boolean;
  message: string;
};

export type ToolEvent = {
  tool: string;
  input: Record<string, unknown>;
  output: unknown;
};

const ACTION_TYPES = new Set([
  "email_draft",
  "calendar_event",
  "zoom_meeting",
  "reminder",
]);

function isAgentAction(value: unknown): value is AgentAction {
  if (!value || typeof value !== "object") return false;
  const type = (value as { type?: string }).type;
  return typeof type === "string" && ACTION_TYPES.has(type);
}

function parseOutput(output: unknown): unknown {
  if (typeof output === "string") {
    try {
      return JSON.parse(output);
    } catch {
      return output;
    }
  }
  return output;
}

function actionFromDraftEmail(
  input: Record<string, unknown>,
  output: unknown
): EmailDraftAction | null {
  const to = input.to;
  const subject = String(input.subject ?? "");
  const body = String(input.body ?? "");
  if (!Array.isArray(to) || to.length === 0) return null;

  const parsed = parseOutput(output) as Record<string, unknown> | null;
  const draftId = String(parsed?.id ?? parsed?.draftId ?? "");

  return {
    type: "email_draft",
    draftId,
    to: to.join(", "),
    subject,
    body,
  };
}

export function extractActions(toolEvents: ToolEvent[]): AgentAction[] {
  const actions: AgentAction[] = [];

  for (const event of toolEvents) {
    const output = parseOutput(event.output);

    if (isAgentAction(output)) {
      actions.push(output);
      continue;
    }

    if (event.tool === "draft_email") {
      const action = actionFromDraftEmail(event.input, output);
      if (action) actions.push(action);
    }
  }

  return actions;
}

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

export type ActionStatus = "pending" | "executing" | "completed" | "failed";

export type AgentActionResult = {
  success: boolean;
  message: string;
};

export type ExecuteActionType =
  | "email_send"
  | "calendar_event"
  | "zoom_meeting"
  | "reminder";

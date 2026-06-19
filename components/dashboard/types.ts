export type ActiveNav =
  | "inbox"
  | "calendar"
  | "zoom"
  | "daily-brief"
  | "teams"
  | "integrations"
  | "knowledge"
  | "ai"
  | "automations"
  | "settings"
  | null;

export interface Connector {
  id: string;
  name: string;
  icon: "gmail" | "calendar" | "zoom" | "notion" | "drive" | "slack";
  status: "connected" | "connecting" | "disconnected";
  progress: number;
  details: string;
  syncTime: string;
  capabilities: string[];
}

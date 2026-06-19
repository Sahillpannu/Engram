import type { TriagePriority } from "./webhook-schemas";

export const TRIAGE_BADGE_STYLES: Record<
  TriagePriority,
  { label: string; bg: string; color: string }
> = {
  urgent: { label: "Urgent", bg: "rgba(239,68,68,0.15)", color: "#EF4444" },
  newsletter: { label: "Newsletter", bg: "rgba(99,102,241,0.15)", color: "#6366F1" },
  spam: { label: "Spam", bg: "rgba(107,114,128,0.15)", color: "#6B7280" },
  action_required: { label: "Action Required", bg: "rgba(245,158,11,0.15)", color: "#F59E0B" },
  primary: { label: "Primary", bg: "rgba(249,115,22,0.12)", color: "#F97316" },
};

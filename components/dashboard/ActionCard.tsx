'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import type { AgentAction, ActionStatus } from '@/lib/agent-actions';
import EmailDraftCard from './cards/EmailDraftCard';
import CalendarEventCard from './cards/CalendarEventCard';
import ZoomMeetingCard from './cards/ZoomMeetingCard';
import ReminderCard from './cards/ReminderCard';

interface ActionCardProps {
  action: AgentAction;
  status: ActionStatus;
  resultMessage?: string;
  isDarkMode: boolean;
  onExecute: () => void;
  onEdit?: () => void;
}

const PRIMARY_LABELS: Record<AgentAction['type'], string> = {
  email_draft: 'Send Email',
  calendar_event: 'Create Event',
  zoom_meeting: 'Schedule Meeting',
  reminder: 'Create Reminder',
};

const theme = {
  dark: {
    text: '#E2E8F0',
    label: '#94A3B8',
    border: '#2A2B2E',
    btnPrimary: '#F97316',
    btnPrimaryText: '#F7F5F0',
    success: '#F97316',
    error: '#94A3B8',
  },
  light: {
    text: '#2D2B26',
    label: '#615E56',
    border: '#DDD9D0',
    btnPrimary: '#EA580C',
    btnPrimaryText: '#F7F5F0',
    success: '#EA580C',
    error: '#615E56',
  },
} as const;

export default function ActionCard({
  action,
  status,
  resultMessage,
  isDarkMode,
  onExecute,
  onEdit,
}: ActionCardProps) {
  const t = isDarkMode ? theme.dark : theme.light;
  const isDone = status === 'completed';
  const isFailed = status === 'failed';
  const isExecuting = status === 'executing';

  if (isDone && resultMessage) {
    return (
      <div style={{ marginTop: 12, fontSize: 13, color: t.success, fontWeight: 500 }}>
        ✅ {resultMessage}
      </div>
    );
  }

  return (
    <div>
      {action.type === 'email_draft' && (
        <EmailDraftCard action={action} isDarkMode={isDarkMode} />
      )}
      {action.type === 'calendar_event' && (
        <CalendarEventCard action={action} isDarkMode={isDarkMode} />
      )}
      {action.type === 'zoom_meeting' && (
        <ZoomMeetingCard action={action} isDarkMode={isDarkMode} />
      )}
      {action.type === 'reminder' && (
        <ReminderCard action={action} isDarkMode={isDarkMode} />
      )}

      {!isDone && (
        <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onEdit && action.type === 'email_draft' && (
            <button
              type="button"
              onClick={onEdit}
              disabled={isExecuting}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                border: `1px solid ${t.border}`,
                background: 'transparent',
                color: t.text,
                fontSize: 13,
                fontWeight: 500,
                cursor: isExecuting ? 'not-allowed' : 'pointer',
                opacity: isExecuting ? 0.6 : 1,
              }}
            >
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={onExecute}
            disabled={isExecuting}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${t.border}`,
              background: t.btnPrimary,
              color: t.btnPrimaryText,
              fontSize: 13,
              fontWeight: 600,
              cursor: isExecuting ? 'not-allowed' : 'pointer',
              opacity: isExecuting ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {isExecuting && <Loader2 size={14} className="animate-spin" />}
            {PRIMARY_LABELS[action.type]}
          </button>
        </div>
      )}

      {isFailed && resultMessage && (
        <div style={{ marginTop: 8, fontSize: 12, color: t.error }}>
          {resultMessage}
        </div>
      )}
    </div>
  );
}

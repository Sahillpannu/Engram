'use client';

import React from 'react';
import { Calendar, Mail, Clock, MapPin } from 'lucide-react';
import { extractEmailAddress } from '@/lib/email-utils';

interface ContactContextSidebarProps {
  isDarkMode: boolean;
  selectedEmail: {
    from: string;
    subject?: string;
    date?: string;
  } | null;
  calendarEvents: Array<{
    id: string;
    summary?: string;
    title?: string;
    start?: { dateTime?: string; date?: string };
    location?: string;
  }>;
  contactEvents?: Array<{
    id: string;
    summary: string;
    start?: string;
    end?: string;
    location?: string;
  }>;
}

export default function ContactContextSidebar({
  isDarkMode,
  selectedEmail,
  calendarEvents,
  contactEvents = [],
}: ContactContextSidebarProps) {
  if (!selectedEmail) return null;

  const email = extractEmailAddress(selectedEmail.from);
  const displayName = selectedEmail.from.replace(/<.*>/, '').trim() || email;

  const matched =
    contactEvents.length > 0
      ? contactEvents
      : calendarEvents.filter((ev) =>
          (ev as { attendees?: { email: string }[] }).attendees?.some((a) =>
            a.email.toLowerCase().includes(email)
          )
        );

  const colors = isDarkMode
    ? { bg: '#141517', border: '#2A2B2E', text: '#F1F5F9', sub: '#94A3B8', card: '#202124' }
    : { bg: '#F7F5F0', border: '#DDD9D0', text: '#2D2B26', sub: '#615E56', card: '#FFFFFF' };

  return (
    <aside
      aria-label="Contact context"
      style={{
        width: '280px',
        flexShrink: 0,
        borderLeft: `1px solid ${colors.border}`,
        backgroundColor: colors.bg,
        padding: '20px 16px',
        overflowY: 'auto',
        height: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <Mail size={16} color={colors.sub} />
        <span style={{ fontSize: '12px', fontWeight: 600, color: colors.sub, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Contact Context
        </span>
      </div>

      <div
        style={{
          padding: '14px',
          borderRadius: '12px',
          backgroundColor: colors.card,
          border: `1px solid ${colors.border}`,
          marginBottom: '16px',
        }}
      >
        <div style={{ fontSize: '15px', fontWeight: 600, color: colors.text, marginBottom: '4px' }}>{displayName}</div>
        <div style={{ fontSize: '12px', color: colors.sub, wordBreak: 'break-all' }}>{email}</div>
        {selectedEmail.subject && (
          <div style={{ fontSize: '12px', color: colors.sub, marginTop: '10px', lineHeight: 1.4 }}>
            Re: {selectedEmail.subject}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <Calendar size={15} color={colors.sub} />
        <span style={{ fontSize: '13px', fontWeight: 600, color: colors.text }}>Upcoming with {displayName.split(' ')[0]}</span>
      </div>

      {matched.length === 0 ? (
        <p style={{ fontSize: '12px', color: colors.sub, lineHeight: 1.5, margin: 0 }}>
          No upcoming calendar events with this contact. Press <kbd style={{ fontSize: '11px' }}>⌘K</kbd> to schedule one via AI.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {matched.slice(0, 5).map((ev) => {
            const startRaw = 'start' in ev ? ev.start : undefined;
            const start =
              typeof startRaw === 'string'
                ? new Date(startRaw)
                : startRaw?.dateTime
                  ? new Date(startRaw.dateTime)
                  : startRaw?.date
                    ? new Date(startRaw.date)
                    : null;
            const title =
              'summary' in ev
                ? (ev as { summary?: string; title?: string }).summary ||
                  (ev as { summary?: string; title?: string }).title ||
                  'Meeting'
                : (ev as { summary: string }).summary || 'Meeting';
            const loc = 'location' in ev ? ev.location : undefined;

            return (
              <div
                key={ev.id}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  backgroundColor: colors.card,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: 600, color: colors.text, marginBottom: '6px' }}>{title}</div>
                {start && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: colors.sub, marginBottom: '4px' }}>
                    <Clock size={12} />
                    {start.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                  </div>
                )}
                {loc && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: colors.sub }}>
                    <MapPin size={12} />
                    {loc}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}

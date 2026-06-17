'use client';

import React from 'react';
import type { EmailDraftAction } from '@/lib/agent-actions';

interface EmailDraftCardProps {
  action: EmailDraftAction;
  isDarkMode: boolean;
}

export default function EmailDraftCard({ action, isDarkMode }: EmailDraftCardProps) {
  const border = isDarkMode ? '#334155' : '#E5E7EB';
  const labelColor = isDarkMode ? '#94A3B8' : '#6B7280';
  const textColor = isDarkMode ? '#E2E8F0' : '#1F2937';

  return (
    <div
      style={{
        marginTop: 12,
        padding: '12px 14px',
        borderRadius: 8,
        border: `1px solid ${border}`,
        backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 16 }}>📧</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: textColor }}>Draft Email</span>
      </div>
      <div style={{ fontSize: 12, lineHeight: 1.6, color: textColor }}>
        <div><span style={{ color: labelColor }}>To:</span> {action.to}</div>
        <div><span style={{ color: labelColor }}>Subject:</span> {action.subject}</div>
        <div
          style={{
            marginTop: 8,
            padding: '8px 10px',
            borderRadius: 6,
            backgroundColor: isDarkMode ? '#1E293B' : '#F9FAFB',
            whiteSpace: 'pre-wrap',
          }}
        >
          {action.body}
        </div>
      </div>
    </div>
  );
}

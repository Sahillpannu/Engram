'use client';

import React, { useState, useEffect } from 'react';
import type { EmailDraftAction } from '@/lib/agent-actions';

interface EditEmailDraftModalProps {
  action: EmailDraftAction;
  isDarkMode: boolean;
  onSave: (updated: EmailDraftAction) => void;
  onClose: () => void;
}

export default function EditEmailDraftModal({
  action,
  isDarkMode,
  onSave,
  onClose,
}: EditEmailDraftModalProps) {
  const [to, setTo] = useState(action.to);
  const [subject, setSubject] = useState(action.subject);
  const [body, setBody] = useState(action.body);

  useEffect(() => {
    setTo(action.to);
    setSubject(action.subject);
    setBody(action.body);
  }, [action]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const bg = isDarkMode ? '#1A1B1E' : '#F7F5F0';
  const border = isDarkMode ? '#2A2B2E' : '#DDD9D0';
  const textColor = isDarkMode ? '#E2E8F0' : '#2D2B26';
  const labelColor = isDarkMode ? '#94A3B8' : '#615E56';
  const inputBg = isDarkMode ? '#202124' : '#EAE5DB';
  const btnPrimary = isDarkMode ? '#F97316' : '#EA580C';
  const btnPrimaryText = '#F7F5F0';

  const handleSave = () => {
    onSave({ ...action, to, subject, body });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit email draft"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 480,
          backgroundColor: bg,
          borderRadius: 12,
          border: `1px solid ${border}`,
          padding: 20,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600, color: isDarkMode ? '#F97316' : '#EA580C' }}>
          Edit Draft Email
        </h3>

        <label style={{ display: 'block', fontSize: 12, color: labelColor, marginBottom: 4 }}>To</label>
        <input
          value={to}
          onChange={(e) => setTo(e.target.value)}
          style={{
            width: '100%',
            marginBottom: 12,
            padding: '8px 10px',
            borderRadius: 6,
            border: `1px solid ${border}`,
            backgroundColor: inputBg,
            color: textColor,
            fontSize: 13,
          }}
        />

        <label style={{ display: 'block', fontSize: 12, color: labelColor, marginBottom: 4 }}>Subject</label>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          style={{
            width: '100%',
            marginBottom: 12,
            padding: '8px 10px',
            borderRadius: 6,
            border: `1px solid ${border}`,
            backgroundColor: inputBg,
            color: textColor,
            fontSize: 13,
          }}
        />

        <label style={{ display: 'block', fontSize: 12, color: labelColor, marginBottom: 4 }}>Body</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={6}
          style={{
            width: '100%',
            marginBottom: 16,
            padding: '8px 10px',
            borderRadius: 6,
            border: `1px solid ${border}`,
            backgroundColor: inputBg,
            color: textColor,
            fontSize: 13,
            resize: 'vertical',
          }}
        />

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${border}`,
              background: 'transparent',
              color: textColor,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${border}`,
              background: btnPrimary,
              color: btnPrimaryText,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

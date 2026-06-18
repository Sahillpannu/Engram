'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, Sparkles, ArrowUp, Loader2, Send } from 'lucide-react';

interface ComposeEmailPanelProps {
  isDarkMode: boolean;
  userEmail?: string;
  tenantId?: string;
  onClose: () => void;
}

const theme = {
  dark: {
    border: '#2A2B2E',
    bg: '#202124',
    innerBg: '#1A1B1E',
    label: '#94A3B8',
    text: '#E2E8F0',
    title: '#A7F3D0',
    agentBarBg: '#141517',
    agentInputBg: '#252629',
  },
  light: {
    border: '#DDD9D0',
    bg: '#FFFFFF',
    innerBg: '#EAE5DB',
    label: '#615E56',
    text: '#2D2B26',
    title: '#212E26',
    agentBarBg: '#EFECE6',
    agentInputBg: '#F7F5F0',
  },
} as const;

function parseDraftFromText(text: string): { to?: string; subject?: string; body?: string } {
  const toMatch = text.match(/^To:\s*(.+)$/im);
  const subjectMatch = text.match(/^Subject:\s*(.+)$/im);
  const bodyMatch = text.match(/(?:^Body:\s*\n?|^---\s*\n)([\s\S]*)$/im);

  if (toMatch || subjectMatch || bodyMatch) {
    return {
      to: toMatch?.[1]?.trim(),
      subject: subjectMatch?.[1]?.trim(),
      body: bodyMatch?.[1]?.trim() ?? text,
    };
  }

  return { body: text };
}

export default function ComposeEmailPanel({
  isDarkMode,
  userEmail = '',
  tenantId = 'default',
  onClose,
}: ComposeEmailPanelProps) {
  const t = isDarkMode ? theme.dark : theme.light;
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [agentPrompt, setAgentPrompt] = useState('');
  const [isAgentWriting, setIsAgentWriting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<string | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [body]);

  const runAgentCompose = async (prompt: string) => {
    if (!prompt.trim() || isAgentWriting) return;

    setIsAgentWriting(true);
    setSendStatus(null);
    setBody('');

    const composeMessage =
      `Draft a professional email based on this instruction: "${prompt.trim()}". ` +
      `If recipient or subject are obvious from the instruction, include them. ` +
      `Write the full email body ready to send.`;

    const token = localStorage.getItem('token');

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: composeMessage,
          user_id: userEmail || 'dashboard-user',
          tenant_id: tenantId,
          history: [],
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error('Agent stream unavailable');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamed = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6)) as {
              type: string;
              content?: string;
              tool?: string;
              input?: Record<string, unknown>;
              output?: unknown;
            };

            if (event.type === 'token' && event.content) {
              streamed += event.content;
              const parsed = parseDraftFromText(streamed);
              if (parsed.to) setTo(parsed.to);
              if (parsed.subject) setSubject(parsed.subject);
              setBody(parsed.body ?? streamed);
            }

            if (event.type === 'tool_end' && event.tool === 'draft_email' && event.input) {
              const input = event.input;
              if (Array.isArray(input.to) && input.to.length > 0) {
                setTo((input.to as string[]).join(', '));
              }
              if (input.subject) setSubject(String(input.subject));
              if (input.body) setBody(String(input.body));
            }

            if (event.type === 'done' && event.content) {
              const parsed = parseDraftFromText(event.content);
              if (parsed.to) setTo(parsed.to);
              if (parsed.subject) setSubject(parsed.subject);
              setBody(parsed.body ?? event.content);
            }
          } catch {
            // ignore malformed SSE chunks
          }
        }
      }

      if (!streamed && !body) {
        throw new Error('No content streamed');
      }
    } catch {
      // Fallback to sync endpoint
      try {
        const syncRes = await fetch('/api/agent/chat/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            message: composeMessage,
            user_id: userEmail || 'dashboard-user',
            tenant_id: tenantId,
            history: [],
          }),
        });

        const data = await syncRes.json() as {
          response?: string;
          actions?: Array<{ type: string; to?: string; subject?: string; body?: string }>;
        };

        const draftAction = data.actions?.find((a) => a.type === 'email_draft');
        if (draftAction) {
          if (draftAction.to) setTo(draftAction.to);
          if (draftAction.subject) setSubject(draftAction.subject);
          if (draftAction.body) {
            setBody('');
            const text = draftAction.body;
            for (let i = 0; i < text.length; i++) {
              await new Promise((r) => setTimeout(r, 8));
              setBody(text.slice(0, i + 1));
            }
          }
        } else if (data.response) {
          const parsed = parseDraftFromText(data.response);
          if (parsed.to) setTo(parsed.to);
          if (parsed.subject) setSubject(parsed.subject);
          const text = parsed.body ?? data.response;
          setBody('');
          for (let i = 0; i < text.length; i++) {
            await new Promise((r) => setTimeout(r, 8));
            setBody(text.slice(0, i + 1));
          }
        }
      } catch {
        setSendStatus('Could not reach the agent. Try again or write manually.');
      }
    } finally {
      setIsAgentWriting(false);
      setAgentPrompt('');
    }
  };

  const handleSendEmail = async () => {
    if (!to.trim() || !subject.trim() || !body.trim() || isSending) return;

    setIsSending(true);
    setSendStatus(null);
    const token = localStorage.getItem('token');

    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          to: to.trim(),
          subject: subject.trim(),
          body: body.trim(),
          tenant_id: tenantId,
        }),
      });

      const data = await res.json() as { success?: boolean; message?: string };
      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Failed to send');
      }

      setSendStatus('Email sent successfully.');
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      setSendStatus(err instanceof Error ? err.message : 'Failed to send email');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
      }}
    >
      <div style={{ padding: '32px 32px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: t.label,
              cursor: 'pointer',
              fontSize: '14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              transition: 'background 0.2s, color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = t.innerBg;
              e.currentTarget.style.color = t.text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = t.label;
            }}
          >
            <ChevronLeft size={16} />
            Back to inbox
          </button>

          <button
            onClick={handleSendEmail}
            disabled={isSending || !to.trim() || !subject.trim() || !body.trim()}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: isSending || !to.trim() || !subject.trim() || !body.trim()
                ? (isDarkMode ? '#334155' : '#CBD5E1')
                : (isDarkMode ? '#10B981' : '#3E5346'),
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: isSending || !to.trim() || !subject.trim() || !body.trim() ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'background 0.2s ease',
            }}
          >
            {isSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            Send
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 32px 16px', minHeight: 0 }}>
        <div
          style={{
            padding: '24px',
            borderRadius: '16px',
            border: `1px solid ${t.border}`,
            backgroundColor: t.bg,
            boxShadow: isDarkMode ? 'none' : '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <span style={{ fontSize: 18 }}>📧</span>
            <span style={{ fontSize: 15, fontWeight: 600, color: t.title }}>Draft Email</span>
            {isAgentWriting && (
              <span style={{ fontSize: 12, color: t.label, display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>
                <Loader2 size={12} className="animate-spin" />
                Agent is writing…
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: t.label, marginBottom: 6, fontWeight: 500 }}>To</label>
              <input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="recipient@example.com"
                disabled={isAgentWriting}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.innerBg,
                  color: t.text,
                  fontSize: 14,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: t.label, marginBottom: 6, fontWeight: 500 }}>Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
                disabled={isAgentWriting}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.innerBg,
                  color: t.text,
                  fontSize: 14,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: t.label, marginBottom: 6, fontWeight: 500 }}>Body</label>
              <textarea
                ref={bodyRef}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your email here, or ask the agent below to compose it for you…"
                rows={14}
                disabled={isAgentWriting}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 8,
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.innerBg,
                  color: t.text,
                  fontSize: 14,
                  lineHeight: 1.7,
                  resize: 'vertical',
                  outline: 'none',
                  fontFamily: 'Inter, sans-serif',
                  boxSizing: 'border-box',
                  whiteSpace: 'pre-wrap',
                }}
              />
            </div>
          </div>

          {sendStatus && (
            <p style={{
              marginTop: 12,
              fontSize: 13,
              color: sendStatus.includes('success') ? (isDarkMode ? '#34D399' : '#059669') : '#EF4444',
            }}>
              {sendStatus}
            </p>
          )}
        </div>
      </div>

      {/* Agent bar */}
      <div
        style={{
          flexShrink: 0,
          padding: '16px 32px 24px',
          backgroundColor: t.agentBarBg,
          borderTop: `1px solid ${t.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Sparkles size={14} style={{ color: isDarkMode ? '#34D399' : '#3E5346' }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: t.label, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Agent
          </span>
          <span style={{ fontSize: 12, color: t.label }}>
            — tell Engram what to write and watch it appear above
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAgentCompose(agentPrompt);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            borderRadius: 12,
            backgroundColor: t.agentInputBg,
            border: `1px solid ${t.border}`,
            padding: '10px 14px',
          }}
        >
          <input
            type="text"
            value={agentPrompt}
            onChange={(e) => setAgentPrompt(e.target.value)}
            placeholder={isAgentWriting ? 'Agent is composing…' : 'e.g. Write a follow-up to Sarah about tomorrow\'s meeting'}
            disabled={isAgentWriting}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: t.text,
              fontSize: 14,
              fontFamily: 'Inter, sans-serif',
            }}
          />
          <button
            type="submit"
            disabled={!agentPrompt.trim() || isAgentWriting}
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: 'none',
              background: agentPrompt.trim() && !isAgentWriting
                ? (isDarkMode ? 'linear-gradient(135deg, #10B981, #059669)' : 'linear-gradient(135deg, #3E5346, #212E26)')
                : (isDarkMode ? '#334155' : '#E5E1D8'),
              color: '#fff',
              cursor: !agentPrompt.trim() || isAgentWriting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'background 0.15s ease',
            }}
          >
            {isAgentWriting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ArrowUp size={16} style={{ strokeWidth: 2.5 }} />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Sunrise, Mail, Calendar, Brain, RefreshCw, Quote } from 'lucide-react';

interface DailyBriefProps {
  isDarkMode: boolean;
  tenantId: string;
}

interface DailySummary {
  ready: true;
  generatedAt: string;
  emailsToReply: number;
  meetingsToday: number;
  yesterdaySummary: string;
  motivationalQuote: string;
  raw: string;
}

type DailySummaryResponse = DailySummary | { ready: false };

export default function DailyBriefWorkspace({ isDarkMode, tenantId }: DailyBriefProps) {
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  const colors = isDarkMode ? {
    bg: '#141517',
    card: '#202124',
    border: '#2A2B2E',
    text: '#F1F5F9',
    subText: '#94A3B8',
    accent: '#DDD9D0',
  } : {
    bg: '#EFECE6',
    card: '#FFFFFF',
    border: '#DDD9D0',
    text: '#2D2B26',
    subText: '#615E56',
    accent: '#2D2B26',
  };

  const dailySummaryUrl = useMemo(
    () => `/api/agent/daily-summary/${encodeURIComponent(tenantId)}`,
    [tenantId]
  );

  const regenerate = async () => {
    setRegenerating(true);
    const targetUrl = `${dailySummaryUrl}/generate`;
    try {
      const res = await fetch(targetUrl, { method: 'POST' });
      const data = await res.json() as DailySummaryResponse;
      if (data.ready) {
        setSummary(data);
      }
    } catch (err) {
      console.error('[DailyBrief] regenerate failed:', err);
    } finally {
      setRegenerating(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const targetUrl = dailySummaryUrl;

    fetch(targetUrl)
      .then(async (res) => await res.json() as DailySummaryResponse)
      .then((data) => {
        if (!cancelled && data.ready) {
          setSummary(data);
        }
      })
      .catch((err) => {
        console.error('[DailyBrief] fetch failed:', err);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dailySummaryUrl]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      });
    } catch {
      return '';
    }
  };

  return (
    <div style={{
      padding: '32px',
      height: '100%',
      overflowY: 'auto',
      backgroundColor: colors.bg,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <Sunrise size={24} style={{ color: '#F59E0B' }} />
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: colors.text, margin: 0 }}>
              Daily Brief
            </h2>
          </div>
          <p style={{ fontSize: '13px', color: colors.subText, margin: 0 }}>
            {greeting()}, Hitesh - {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              timeZone: 'Asia/Kolkata',
            })}
          </p>
        </div>
        <button
          onClick={regenerate}
          disabled={regenerating}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            borderRadius: '8px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.card,
            color: colors.subText,
            fontSize: '12px',
            fontWeight: 600,
            cursor: regenerating ? 'not-allowed' : 'pointer',
            opacity: regenerating ? 0.6 : 1,
          }}
        >
          <RefreshCw size={12} className={regenerating ? 'animate-spin' : ''} />
          {regenerating ? 'Generating...' : 'Regenerate'}
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[1, 2, 3].map((item) => (
            <div key={item} style={{
              height: '100px',
              borderRadius: '12px',
              backgroundColor: colors.card,
              border: `1px solid ${colors.border}`,
              opacity: 0.5,
            }} />
          ))}
        </div>
      ) : !summary ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: colors.subText }}>
          <Brain size={40} style={{ marginBottom: '16px', opacity: 0.4 }} />
          <p style={{ fontSize: '14px', margin: '0 0 16px' }}>No brief generated yet.</p>
          <button onClick={regenerate} style={{
            padding: '10px 20px',
            borderRadius: '8px',
            backgroundColor: '#1F2937',
            color: '#FFFFFF',
            border: 'none',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer',
          }}>
            Generate Now
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{
              padding: '20px',
              borderRadius: '12px',
              backgroundColor: colors.card,
              border: `1px solid ${colors.border}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Mail size={16} style={{ color: '#3B82F6' }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: colors.subText, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Emails to Reply</span>
              </div>
              <div style={{ fontSize: '36px', fontWeight: 700, color: colors.text }}>{summary.emailsToReply}</div>
              <div style={{ fontSize: '12px', color: colors.subText, marginTop: '4px' }}>unread in primary</div>
            </div>

            <div style={{
              padding: '20px',
              borderRadius: '12px',
              backgroundColor: colors.card,
              border: `1px solid ${colors.border}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Calendar size={16} style={{ color: isDarkMode ? '#F97316' : '#EA580C' }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: colors.subText, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Meetings Today</span>
              </div>
              <div style={{ fontSize: '36px', fontWeight: 700, color: colors.text }}>{summary.meetingsToday}</div>
              <div style={{ fontSize: '12px', color: colors.subText, marginTop: '4px' }}>on your calendar</div>
            </div>
          </div>

          <div style={{
            padding: '20px',
            borderRadius: '12px',
            backgroundColor: colors.card,
            border: `1px solid ${colors.border}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Brain size={16} style={{ color: '#F59E0B' }} />
              <span style={{ fontSize: '12px', fontWeight: 700, color: colors.subText, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Yesterday&apos;s Progress</span>
            </div>
            <p style={{ fontSize: '14px', color: colors.text, lineHeight: '1.7', margin: 0 }}>
              {summary.yesterdaySummary}
            </p>
          </div>

          <div style={{
            padding: '20px',
            borderRadius: '12px',
            backgroundColor: isDarkMode ? '#1A1B1E' : '#F7F5F0',
            border: `1px solid ${colors.border}`,
            borderLeft: '4px solid #F59E0B',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <Quote size={18} style={{ color: '#F59E0B', flexShrink: 0, marginTop: '2px' }} />
              <p style={{
                fontSize: '15px',
                fontStyle: 'italic',
                color: colors.text,
                lineHeight: '1.6',
                margin: 0,
                fontWeight: 500,
              }}>
                {summary.motivationalQuote}
              </p>
            </div>
          </div>

          <p style={{ fontSize: '11px', color: colors.subText, textAlign: 'center', margin: 0 }}>
            Generated at {formatTime(summary.generatedAt)} - Updates daily at 6 AM
          </p>
        </div>
      )}
    </div>
  );
}

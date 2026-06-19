'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Video,
  Clock,
  Users,
  Sparkles,
  Search,
  Plus,
  ChevronLeft,
  Play,
  CheckSquare,
  FileText,
  ExternalLink,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { subscribeSync } from '@/lib/sync-bus';

interface Meeting {
  id: string;
  transcriptId: string;
  title: string;
  date: string;
  duration: number;
  participants: string[];
  meetingLink: string;
  summaryOverview: string;
  actionItems: string[];
  nextSteps: string[];
  transcriptText?: string;
  source: string;
}

interface ZoomWorkspaceProps {
  isDarkMode: boolean;
  colors: any;
  isZoomConnected: boolean;
  isFirefliesConnected: boolean;
  onConnectZoom: () => void;
  onConnectFireflies: () => void;
  tenantId: string;
  onSendMessage?: (prompt: string) => void;
}

export default function ZoomWorkspace({
  isDarkMode,
  colors,
  isZoomConnected,
  isFirefliesConnected,
  onConnectZoom,
  onConnectFireflies,
  tenantId,
  onSendMessage
}: ZoomWorkspaceProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const bothConnected = isZoomConnected && isFirefliesConnected;
  const anyConnected = isZoomConnected || isFirefliesConnected;

  // Fetch meetings from API
  const fetchMeetings = useCallback(async (forceSync = false) => {
    if (!bothConnected) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const url = `/api/corsair/meetings${forceSync ? '?sync=1' : ''}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setMeetings(data.meetings || []);
        setError(null);
      } else if (data.notConnected) {
        setMeetings([]);
        setError(data.message || 'Fireflies not connected');
      } else {
        setError(data.error || 'Failed to fetch meetings');
      }
    } catch (err) {
      console.error('Failed to fetch meetings:', err);
      setError('Failed to fetch meetings');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, [bothConnected]);

  // Initial fetch
  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  // SSE subscription for real-time updates
  useEffect(() => {
    if (!tenantId) return;

    const unsubscribe = subscribeSync(tenantId, (event) => {
      if (event.type === 'meetings_updated' || event.type === 'meetings_sync_complete') {
        // Refetch meetings when SSE update received
        fetchMeetings();
      }
    });

    return unsubscribe;
  }, [tenantId, fetchMeetings]);

  // Manual sync handler
  const handleSync = async () => {
    setSyncing(true);
    await fetchMeetings(true);
  };

  // Filter meetings based on search
  const filteredMeetings = useMemo(() => {
    if (!searchQuery.trim()) return meetings;
    const q = searchQuery.toLowerCase();
    return meetings.filter(m =>
      m.title?.toLowerCase().includes(q) ||
      m.summaryOverview?.toLowerCase().includes(q) ||
      m.participants?.some(p => p.toLowerCase().includes(q))
    );
  }, [meetings, searchQuery]);

  // Parse transcript text into sentences for display
  const parseTranscript = (text: string): Array<{ speaker_name: string; text: string }> => {
    const sentences: Array<{ speaker_name: string; text: string }> = [];
    if (!text) return sentences;

    const lines = text.split('\n');
    for (const line of lines) {
      const match = line.match(/^([^:]+):\s*(.+)$/);
      if (match) {
        sentences.push({
          speaker_name: match[1].trim(),
          text: match[2].trim()
        });
      }
    }
    return sentences;
  };

  // Not connected state
  if (!anyConnected) {
    return (
      <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <Video size={24} style={{ color: colors.text }} />
          <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text }}>Meetings</h2>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          borderRadius: '16px',
          backgroundColor: colors.cardBg,
          border: `1px solid ${colors.border}`,
          textAlign: 'center',
          gap: '16px',
          marginTop: '12px',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: colors.iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0B84FE'
          }}>
            <Video size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 6px 0' }}>Zoom & Fireflies Disconnected</h3>
            <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '320px', lineHeight: 1.5 }}>
              Connect Zoom and Fireflies to schedule recorded meetings and automatically ingest transcripts into your AI memory.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={onConnectZoom}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: '#0B84FE',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0267D2'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0B84FE'}
            >
              Connect Zoom
            </button>
            <button
              onClick={onConnectFireflies}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: isDarkMode ? '#334155' : '#e5e7eb',
                color: colors.text,
                border: `1px solid ${colors.border}`,
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isDarkMode ? '#475569' : '#d1d5db'}
            >
              Connect Fireflies
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Partially connected (Zoom only)
  if (isZoomConnected && !isFirefliesConnected) {
    return (
      <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <Video size={24} style={{ color: colors.text }} />
          <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text }}>Meetings</h2>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          borderRadius: '16px',
          backgroundColor: colors.cardBg,
          border: `1px solid ${colors.border}`,
          textAlign: 'center',
          gap: '16px',
          marginTop: '12px',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: 'rgba(249, 115, 22, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#F97316'
          }}>
            <CheckSquare size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 6px 0' }}>Zoom Connected</h3>
            <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '320px', lineHeight: 1.5 }}>
              Zoom is connected for scheduling meetings. Connect Fireflies to automatically record and transcribe your meetings.
            </p>
          </div>
          <button
            onClick={onConnectFireflies}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#0B84FE',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0267D2'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0B84FE'}
          >
            Connect Fireflies for Transcripts
          </button>
        </div>
      </div>
    );
  }

  // Fireflies only (rare but possible)
  if (!isZoomConnected && isFirefliesConnected) {
    return (
      <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <Video size={24} style={{ color: colors.text }} />
          <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text }}>Meetings</h2>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          borderRadius: '16px',
          backgroundColor: colors.cardBg,
          border: `1px solid ${colors.border}`,
          textAlign: 'center',
          gap: '16px',
          marginTop: '12px',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#F59E0B'
          }}>
            <Video size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 6px 0' }}>Fireflies Connected, Zoom Missing</h3>
            <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '320px', lineHeight: 1.5 }}>
              Fireflies is connected for transcripts. Connect Zoom to schedule new meetings with the bot auto-invited.
            </p>
          </div>
          <button
            onClick={onConnectZoom}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#0B84FE',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0267D2'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0B84FE'}
          >
            Connect Zoom for Scheduling
          </button>
        </div>
      </div>
    );
  }

  // Meeting detail view
  if (selectedMeeting) {
    const sentences = parseTranscript(selectedMeeting.transcriptText || '');
    let detailDateStr = 'Some time ago';
    try {
      const meetDate = new Date(selectedMeeting.date);
      detailDateStr = meetDate.toLocaleString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      // Ignore
    }

    return (
      <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
        {/* Back Button */}
        <button
          onClick={() => setSelectedMeeting(null)}
          style={{
            background: 'transparent',
            border: 'none',
            color: colors.subText,
            cursor: 'pointer',
            fontSize: '14px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '6px',
            marginBottom: '24px',
            transition: 'background 0.2s, color 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = colors.iconBg;
            e.currentTarget.style.color = colors.text;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = colors.subText;
          }}
        >
          <ChevronLeft size={16} />
          Back to Meetings
        </button>

        <div style={{
          backgroundColor: colors.cardBg,
          border: `1px solid ${colors.border}`,
          borderRadius: '16px',
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}>
          {/* Meeting Title */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: colors.text, margin: 0, lineHeight: 1.3 }}>
              {selectedMeeting.title}
            </h1>
            {selectedMeeting.meetingLink && (
              <a
                href={selectedMeeting.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#0B84FE',
                  textDecoration: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  backgroundColor: isDarkMode ? 'rgba(11, 132, 254, 0.15)' : 'rgba(11, 132, 254, 0.08)',
                }}
              >
                Zoom Link
                <ExternalLink size={14} />
              </a>
            )}
          </div>

          {/* Metadata */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
            padding: '16px',
            borderRadius: '10px',
            background: isDarkMode ? '#1a1b1e' : '#eae5db',
            fontSize: '13px',
          }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Clock size={16} style={{ color: colors.subText }} />
              <span style={{ fontWeight: 600, color: colors.text }}>Date:</span>
              <span style={{ color: colors.text }}>{detailDateStr}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Clock size={16} style={{ color: colors.subText }} />
              <span style={{ fontWeight: 600, color: colors.text }}>Duration:</span>
              <span style={{ color: colors.text }}>{selectedMeeting.duration} mins</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Users size={16} style={{ color: colors.subText }} />
              <span style={{ fontWeight: 600, color: colors.text }}>Participants:</span>
              <span style={{ color: colors.text }}>{selectedMeeting.participants?.join(', ') || 'N/A'}</span>
            </div>
          </div>

          {/* Overview / Abstract */}
          {selectedMeeting.summaryOverview && (
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} style={{ color: '#0B84FE' }} />
                Overview Summary
              </h3>
              <p style={{ fontSize: '15px', color: colors.text, lineHeight: '1.6', margin: 0 }}>
                {selectedMeeting.summaryOverview}
              </p>
            </div>
          )}

          {/* Action Items */}
          {selectedMeeting.actionItems && selectedMeeting.actionItems.length > 0 && (
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckSquare size={18} style={{ color: isDarkMode ? '#F97316' : '#EA580C' }} />
                Action Items
              </h3>
              <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {selectedMeeting.actionItems.map((item, i) => (
                  <li key={i} style={{ fontSize: '14px', color: colors.text, lineHeight: '1.5' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Transcript Dialogue */}
          {sentences.length > 0 && (
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare size={18} style={{ color: '#818cf8' }} />
                Transcript Conversation
              </h3>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                padding: '16px',
                borderRadius: '10px',
                backgroundColor: isDarkMode ? '#1a1b1e' : '#eae5db',
                maxHeight: '300px',
                overflowY: 'auto'
              }}>
                {sentences.map((s, i) => (
                  <div key={i} style={{ fontSize: '13px', lineHeight: '1.5' }}>
                    <span style={{ fontWeight: 700, color: isDarkMode ? '#F97316' : '#EA580C', marginRight: '6px' }}>
                      {s.speaker_name}:
                    </span>
                    <span style={{ color: colors.text }}>{s.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Quick Actions */}
          <div style={{ height: '1px', background: colors.border }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: isDarkMode ? '#818cf8' : '#4f46e5',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <Sparkles size={14} />
              AI Agent Quick Queries
            </h3>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  onSendMessage?.(`What did we discuss in the meeting "${selectedMeeting.title}"?`);
                }}
                style={{
                  padding: '10px 18px',
                  borderRadius: '8px',
                  backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                  border: `1px solid ${isDarkMode ? '#334155' : '#c7d2fe'}`,
                  color: isDarkMode ? '#cbd5e1' : '#374151',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = isDarkMode ? '#818cf8' : '#4f46e5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = isDarkMode ? '#334155' : '#c7d2fe';
                }}
              >
                Summarize with Agent
              </button>

              <button
                onClick={() => {
                  onSendMessage?.(`What are my action items from the meeting "${selectedMeeting.title}"?`);
                }}
                style={{
                  padding: '10px 18px',
                  borderRadius: '8px',
                  backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                  border: `1px solid ${isDarkMode ? '#334155' : '#c7d2fe'}`,
                  color: isDarkMode ? '#cbd5e1' : '#374151',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = isDarkMode ? '#818cf8' : '#4f46e5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = isDarkMode ? '#334155' : '#c7d2fe';
                }}
              >
                Ask Agent for Action Items
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Meetings list view
  return (
    <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Video size={24} style={{ color: colors.text }} />
          <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text }}>Meetings</h2>
          <span style={{
            fontSize: '12px',
            color: isDarkMode ? '#FFEDD5' : '#EA580C',
            backgroundColor: isDarkMode ? 'rgba(249, 115, 22, 0.15)' : 'rgba(234, 88, 12, 0.12)',
            padding: '2px 8px',
            borderRadius: '99px',
            fontWeight: 600,
          }}>
            {meetings.length} recorded
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {/* Sync button */}
          <button
            onClick={handleSync}
            disabled={syncing}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: colors.cardBg,
              color: colors.text,
              border: `1px solid ${colors.border}`,
              fontWeight: 600,
              fontSize: '13px',
              cursor: syncing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              opacity: syncing ? 0.6 : 1,
            }}
            onMouseEnter={(e) => {
              if (!syncing) e.currentTarget.style.borderColor = '#0B84FE';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = colors.border;
            }}
          >
            <RefreshCw size={14} style={{ animation: syncing ? 'spin 1s linear infinite' : undefined }} />
            {syncing ? 'Syncing...' : 'Sync'}
          </button>

          {/* Schedule button */}
          <button
            onClick={() => {
              onSendMessage?.("Schedule a recorded meeting with the team tomorrow at 3pm for 30 minutes");
            }}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#0B84FE',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0267D2'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0B84FE'}
          >
            <Plus size={16} />
            Schedule Recorded Meeting
          </button>
        </div>
      </div>

      {/* Search box */}
      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: colors.subText }} />
        <input
          type="text"
          placeholder="Search meetings by title, participants, summaries..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            height: '42px',
            borderRadius: '10px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.cardBg,
            paddingLeft: '38px',
            fontSize: '14px',
            outline: 'none',
            color: colors.text,
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Loading state */}
      {loading && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 20px',
          color: colors.subText,
          gap: '16px',
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            border: `3px solid ${colors.border}`,
            borderTopColor: '#0B84FE',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }} />
          <span style={{ fontSize: '14px' }}>Loading meetings...</span>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          color: colors.subText,
          textAlign: 'center',
          gap: '16px',
        }}>
          <Video size={36} style={{ strokeWidth: 1.5, opacity: 0.6 }} />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 4px 0' }}>
              {error}
            </h3>
            <p style={{ fontSize: '13px', color: colors.subText, margin: 0 }}>
              Please check your Zoom and Fireflies connections.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={onConnectZoom}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: '#0B84FE',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Connect Zoom
            </button>
            <button
              onClick={onConnectFireflies}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: isDarkMode ? '#334155' : '#e5e7eb',
                color: colors.text,
                border: `1px solid ${colors.border}`,
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Connect Fireflies
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredMeetings.length === 0 && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 20px',
          color: colors.subText,
          textAlign: 'center',
          gap: '16px',
        }}>
          <Video size={36} style={{ strokeWidth: 1.5, opacity: 0.6 }} />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 4px 0' }}>
              {searchQuery ? 'No meetings match your search' : 'No recorded meetings yet'}
            </h3>
            <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '280px', lineHeight: 1.4 }}>
              {searchQuery
                ? 'Try searching for different keywords like "standup", "roadmap", or "review".'
                : 'Schedule a recorded meeting to get started. The transcript will appear here automatically after the meeting ends.'}
            </p>
          </div>
          {!searchQuery && (
            <button
              onClick={() => {
                onSendMessage?.("Schedule a recorded meeting with the team tomorrow at 3pm for 30 minutes");
              }}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: '#0B84FE',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Schedule Your First Meeting
            </button>
          )}
        </div>
      )}

      {/* List of Meetings */}
      {!loading && !error && filteredMeetings.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredMeetings.map((meeting) => {
            let timeStr = 'Some time ago';
            try {
              const mDate = new Date(meeting.date);
              timeStr = mDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
            } catch (e) {
              // Ignore
            }

            return (
              <div
                key={meeting.id}
                style={{
                  padding: '20px',
                  borderRadius: '12px',
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#0B84FE';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = colors.border;
                }}
                onClick={() => setSelectedMeeting(meeting)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 600, color: colors.text }}>
                      {meeting.title}
                    </span>
                    <span style={{ fontSize: '12px', color: colors.subText }}>
                      Participants: {meeting.participants?.join(', ') || 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span style={{ fontSize: '12px', color: colors.subText }}>
                      {timeStr}
                    </span>
                    <span style={{
                      fontSize: '11px',
                      color: isDarkMode ? '#FFEDD5' : '#EA580C',
                      backgroundColor: isDarkMode ? 'rgba(249, 115, 22, 0.15)' : 'rgba(234, 88, 12, 0.12)',
                      padding: '2px 8px',
                      borderRadius: '99px',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <Play size={10} fill="currentColor" />
                      Recorded
                    </span>
                  </div>
                </div>
                <p style={{
                  fontSize: '13px',
                  color: colors.subText,
                  margin: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  lineHeight: '1.5'
                }}>
                  {meeting.summaryOverview || meeting.transcriptText?.slice(0, 200) || 'No summary available'}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

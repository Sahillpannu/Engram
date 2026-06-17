'use client';

import React, { useState, useMemo } from 'react';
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
  MessageSquare
} from 'lucide-react';

interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  participants: string[];
  meetingLink: string;
  overview: string;
  actionItems: string[];
  nextSteps: string[];
  sentences: Array<{ speaker_name: string; text: string }>;
}

interface ZoomWorkspaceProps {
  isDarkMode: boolean;
  colors: any;
  isZoomConnected: boolean;
  onConnectZoom: () => void;
  onSendMessage?: (prompt: string) => void;
}

const mockMeetings: Meeting[] = [
  {
    id: "mock-transcript-e2e",
    title: "Engram Launch Planning & Corsair Hackathon Sync",
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
    duration: 30,
    participants: ["Hitesh", "Sarah", "Alex"],
    meetingLink: "https://zoom.us/j/9876543210",
    overview: "The team sync'd on the final steps for the Engram AI product demo. We discussed completing the meeting intelligence loop with Zoom and Fireflies, testing the end-to-end webhook integration, and ensuring neon database routing is fully clean.",
    actionItems: [
      "Hitesh to verify the webhook routing and check Google Pub/Sub payloads for collision.",
      "Alex to write automated tests for the search_meeting_transcripts tool.",
      "Sarah to prepare the Pitch Deck and submit the hackathon project page."
    ],
    nextSteps: [
      "Complete testing of the schedule -> record -> ingest -> search loop."
    ],
    sentences: [
      { speaker_name: "Alex", text: "Hey everyone, let's sync on the hackathon submission." },
      { speaker_name: "Hitesh", text: "Yes, I've got the Gmail and Calendar integrations working perfectly. We need to make sure our meeting intelligence loop is bulletproof." },
      { speaker_name: "Sarah", text: "Great. I'll make sure the pitch deck highlights the Zoom and Fireflies integration." },
      { speaker_name: "Alex", text: "Awesome. I'll focus on testing the transcript search and action item extraction." },
      { speaker_name: "Hitesh", text: "Perfect. Let's make sure we verify webhook routing as well, so Pub/Sub payloads don't collide." }
    ]
  },
  {
    id: "mock-meeting-2",
    title: "Corsair SDK Architecture Review",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    duration: 45,
    participants: ["Hitesh", "Corsair Dev Team"],
    meetingLink: "https://zoom.us/j/8837190472",
    overview: "Explored the schema structure of the Gmail and Google Calendar plugins in the Corsair SDK. Discussed handling multi-tenant contexts, token encryption (KEK) policies, and setting up Pub/Sub push notification subscription scopes.",
    actionItems: [
      "Setup the topic_id root credential in Corsair to automate Gmail watch renewals.",
      "Implement HS256 JWT auth token validation for proxy API endpoints."
    ],
    nextSteps: [
      "Conduct a compliance audit check against the Corsair hackathon requirements."
    ],
    sentences: [
      { speaker_name: "Corsair Dev", text: "Welcome Hitesh. Let's review the plugin credential schema. We use a root configuration for shared variables like the Google Pub/Sub topic." },
      { speaker_name: "Hitesh", text: "Understood. So setting the root 'topic_id' means we don't have to manually call watch for every tenant connection?" },
      { speaker_name: "Corsair Dev", text: "Exactly. The platform manages the subscription lifecycle and handles the Google-side renewals automatically." }
    ]
  },
  {
    id: "mock-meeting-3",
    title: "Weekly Standup & Progress Sync",
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
    duration: 20,
    participants: ["Hitesh", "Sarah", "Alex"],
    meetingLink: "https://zoom.us/j/1928374650",
    overview: "Reviewed progress on the Next.js frontend draft, the Neon database integration, and verified the JWT authentication flow. Discussed UI themes and light/dark mode aesthetic choices.",
    actionItems: [
      "Sarah to finalize the pricing page and Razorpay hooks.",
      "Alex to deploy Neon migration scripts."
    ],
    nextSteps: [
      "Prepare the RAG ingestion pipeline for the initial integration sync."
    ],
    sentences: [
      { speaker_name: "Sarah", text: "How's the frontend coming along, Hitesh?" },
      { speaker_name: "Hitesh", text: "We have the core dashboard layout complete with light/dark mode support. I'm focusing on connecting the agent on Hono next." },
      { speaker_name: "Alex", text: "Awesome. I'll make sure the database is migrated and ready for tenant indexing." }
    ]
  }
];

export default function ZoomWorkspace({
  isDarkMode,
  colors,
  isZoomConnected,
  onConnectZoom,
  onSendMessage
}: ZoomWorkspaceProps) {
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter meetings based on search
  const filteredMeetings = useMemo(() => {
    if (!searchQuery.trim()) return mockMeetings;
    const q = searchQuery.toLowerCase();
    return mockMeetings.filter(m => 
      m.title.toLowerCase().includes(q) || 
      m.overview.toLowerCase().includes(q) ||
      m.participants.some(p => p.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  if (!isZoomConnected) {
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
            <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '280px', lineHeight: 1.5 }}>
              Connect Zoom and Fireflies integrations to schedule recorded meetings and auto-ingest transcripts.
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
            Connect Zoom / Fireflies
          </button>
        </div>
      </div>
    );
  }

  if (selectedMeeting) {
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
              <span style={{ color: colors.text }}>{selectedMeeting.participants.join(', ')}</span>
            </div>
          </div>

          {/* Overview / Abstract */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} style={{ color: '#0B84FE' }} />
              Overview Summary
            </h3>
            <p style={{ fontSize: '15px', color: colors.text, lineHeight: '1.6', margin: 0 }}>
              {selectedMeeting.overview}
            </p>
          </div>

          {/* Action Items */}
          {selectedMeeting.actionItems.length > 0 && (
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckSquare size={18} style={{ color: '#10B981' }} />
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
              {selectedMeeting.sentences.map((s, i) => (
                <div key={i} style={{ fontSize: '13px', lineHeight: '1.5' }}>
                  <span style={{ fontWeight: 700, color: isDarkMode ? '#34D399' : '#3E5346', marginRight: '6px' }}>
                    {s.speaker_name}:
                  </span>
                  <span style={{ color: colors.text }}>{s.text}</span>
                </div>
              ))}
            </div>
          </div>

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

  return (
    <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Video size={24} style={{ color: colors.text }} />
          <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text }}>Meetings</h2>
        </div>

        {/* Schedule recorded meeting instruction button */}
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

      {/* List of Meetings */}
      {filteredMeetings.length === 0 ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 20px',
          color: colors.subText,
          textAlign: 'center',
          gap: '16px',
          marginTop: '12px',
        }}>
          <Video size={36} style={{ strokeWidth: 1.5, opacity: 0.6 }} />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 4px 0' }}>
              No meetings found
            </h3>
            <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '280px', lineHeight: 1.4 }}>
              No meeting transcripts match your search term. Try searching for keywords like "hackathon", "standup", or "sdk".
            </p>
          </div>
        </div>
      ) : (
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
                      Participants: {meeting.participants.join(', ')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span style={{ fontSize: '12px', color: colors.subText }}>
                      {timeStr}
                    </span>
                    <span style={{
                      fontSize: '11px',
                      color: isDarkMode ? '#a7f3d0' : '#212e26',
                      backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : 'rgba(62, 83, 70, 0.12)',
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
                  {meeting.overview}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

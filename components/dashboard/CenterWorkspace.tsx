import React from 'react';
import CalendarWorkspace from './CalendarWorkspace';
import { 
  Mail, 
  Calendar, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Search, 
  Users, 
  MapPin, 
  Clock, 
  AlignLeft, 
  X,
  Loader2
} from 'lucide-react';

export interface CalendarEvent {
  id: string;
  summary?: string;
  title?: string;
  description?: string;
  start?: {
    dateTime?: string;
    date?: string;
  };
  end?: {
    dateTime?: string;
    date?: string;
  };
  attendees?: { email: string; responseStatus?: string }[];
  location?: string;
}

interface CenterWorkspaceProps {
  activeNav: string | null;
  activeChannel: string | null;
  activeWorkspace?: string;
  userEmail?: string;
  isDarkMode: boolean;
  emails?: any[];
  isLoadingEmails?: boolean;
  emailError?: string | null;
  gmailConnectUrl?: string | null;
  onRefetchEmails?: () => void;
  // Calendar integration props
  calendarEvents?: CalendarEvent[];
  isLoadingCalendar?: boolean;
  calendarError?: string | null;
  calendarConnectUrl?: string | null;
  onRefetchCalendar?: () => void;
  onSaveCalendarEvent?: (eventData: {
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    attendees?: string[];
    location?: string;
  }) => Promise<any>;
}

export default function CenterWorkspace({
  activeNav,
  activeChannel,
  activeWorkspace = 'inbox',
  userEmail = '',
  isDarkMode,
  emails = [],
  isLoadingEmails = false,
  emailError = null,
  gmailConnectUrl = null,
  onRefetchEmails,
  calendarEvents = [],
  isLoadingCalendar = false,
  calendarError = null,
  calendarConnectUrl = null,
  onRefetchCalendar,
  onSaveCalendarEvent,
}: CenterWorkspaceProps) {
  const colors = isDarkMode ? {
    bg: '#141517',
    text: '#F1F5F9',
    subText: '#94A3B8',
    cardBg: '#202124',
    border: '#2A2B2E',
    iconBg: '#252629',
  } : {
    bg: '#EFECE6',
    text: '#2D2B26',
    subText: '#615E56',
    cardBg: '#F7F5F0',
    border: '#DDD9D0',
    iconBg: '#EAE5DB',
  };

  // Client-side filtering based on active workspace folder
  const filteredEmails = React.useMemo(() => {
    if (activeWorkspace === 'inbox') {
      if (userEmail) {
        const userEmailLower = userEmail.toLowerCase();
        return emails.filter(email => {
          const fromLower = (email.from || '').toLowerCase();
          return !fromLower.includes(userEmailLower);
        });
      }
      return emails;
    }
    if (activeWorkspace === 'sent') {
      if (userEmail) {
        const userEmailLower = userEmail.toLowerCase();
        return emails.filter(email => {
          const fromLower = (email.from || '').toLowerCase();
          return fromLower.includes(userEmailLower);
        });
      }
      return emails.filter(email => {
        const fromLower = (email.from || '').toLowerCase();
        return fromLower.includes('sarah') || fromLower.includes('mitchell') || fromLower.includes('me') || fromLower.includes('hitesh');
      });
    }
    return [];
  }, [emails, activeWorkspace, userEmail]);

  // If nothing specific is selected, show an empty branded state
  if ((activeNav !== 'inbox' && activeNav !== 'calendar') || (activeNav === 'inbox' && activeChannel !== 'email')) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        width: '100%',
        color: colors.subText,
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
        }}>
          <Sparkles size={32} style={{ color: '#6366F1' }} />
        </div>
        <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.text, marginBottom: '8px' }}>
          Welcome to your workspace
        </h2>
        <p style={{ fontSize: '14px', maxWidth: '300px', textAlign: 'center', lineHeight: '1.5' }}>
          Select an item from the sidebar to start working, or ask the agent on the right to perform tasks for you.
        </p>
      </div>
    );
  }

  // Email View
  if (activeNav === 'inbox' && activeChannel === 'email') {
    const handleConnectClick = () => {
      if (gmailConnectUrl) {
        window.open(gmailConnectUrl, 'corsair-oauth-gmail', 'width=620,height=720,left=200,top=100');
      } else {
        // Fallback or redirection
        window.location.hash = 'integrations';
      }
    };

    return (
      <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Mail size={24} style={{ color: colors.text }} />
            <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text, textTransform: 'capitalize' }}>
              {activeWorkspace === 'inbox' ? 'Inbox' : activeWorkspace}
            </h2>
          </div>
          {onRefetchEmails && !isLoadingEmails && (
            <button
              onClick={onRefetchEmails}
              style={{
                background: 'transparent',
                border: 'none',
                color: colors.subText,
                cursor: 'pointer',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 8px',
                borderRadius: '6px',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = colors.iconBg}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              Refresh
            </button>
          )}
        </div>
        
        {isLoadingEmails ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{
                padding: '16px 20px',
                borderRadius: '12px',
                backgroundColor: colors.cardBg,
                border: `1px solid ${colors.border}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                opacity: 0.6,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ width: '30%', height: '14px', borderRadius: '4px', backgroundColor: colors.iconBg }} />
                  <div style={{ width: '15%', height: '12px', borderRadius: '4px', backgroundColor: colors.iconBg }} />
                </div>
                <div style={{ width: '85%', height: '13px', borderRadius: '4px', backgroundColor: colors.iconBg }} />
              </div>
            ))}
          </div>
        ) : emailError === "Gmail not connected" ? (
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
              color: '#6366F1'
            }}>
              <Mail size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 6px 0' }}>Gmail Disconnected</h3>
              <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '280px', lineHeight: 1.5 }}>
                Connect your Google account to sync and read your emails directly in the workspace.
              </p>
            </div>
            <button
              onClick={handleConnectClick}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: '#6366F1',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4F46E5'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6366F1'}
            >
              Connect Gmail
            </button>
          </div>
        ) : emailError ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 20px',
            borderRadius: '16px',
            backgroundColor: colors.cardBg,
            border: `1px solid ${colors.border}`,
            textAlign: 'center',
            gap: '12px',
            marginTop: '12px',
          }}>
            <p style={{ fontSize: '14px', color: '#EF4444', margin: 0 }}>{emailError}</p>
            {onRefetchEmails && (
              <button
                onClick={onRefetchEmails}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  backgroundColor: colors.iconBg,
                  color: colors.text,
                  border: `1px solid ${colors.border}`,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                Retry
              </button>
            )}
          </div>
        ) : filteredEmails.length === 0 ? (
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
            <Mail size={36} style={{ strokeWidth: 1.5, opacity: 0.6 }} />
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 4px 0', textTransform: 'capitalize' }}>
                {activeWorkspace === 'inbox' ? 'Your inbox is empty' :
                 activeWorkspace === 'drafts' ? 'No drafts found' :
                 activeWorkspace === 'sent' ? 'No sent messages' :
                 activeWorkspace === 'spam' ? 'Your spam folder is clean' :
                 activeWorkspace === 'trash' ? 'Trash is empty' : 'No emails found'}
              </h3>
              <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '280px', lineHeight: 1.4 }}>
                {activeWorkspace === 'inbox' ? 'No emails found in this folder.' :
                 activeWorkspace === 'drafts' ? 'Write a new email or ask the AI agent to draft one.' :
                 activeWorkspace === 'sent' ? 'Messages you send will appear here.' :
                 activeWorkspace === 'spam' ? 'Spam messages are deleted automatically after 30 days.' :
                 activeWorkspace === 'trash' ? 'Delete messages to move them to trash.' : 'No emails found.'}
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredEmails.map((email: any) => {
              // Parse date formatted nicely
              let timeStr = 'Some time ago';
              try {
                const mailDate = new Date(email.date);
                const now = new Date();
                const diffMs = now.getTime() - mailDate.getTime();
                const diffMins = Math.floor(diffMs / 60000);
                const diffHours = Math.floor(diffMins / 60);
                const diffDays = Math.floor(diffHours / 24);

                if (diffMins < 60) {
                  timeStr = diffMins <= 1 ? 'Just now' : `${diffMins}m ago`;
                } else if (diffHours < 24) {
                  timeStr = `${diffHours}h ago`;
                } else if (diffDays < 7) {
                  timeStr = `${diffDays}d ago`;
                } else {
                  timeStr = mailDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                }
              } catch (e) {
                // Ignore
              }

              // Extract sender name from From header
              let senderName = email.from;
              let senderEmail = '';
              const match = email.from.match(/^(.*?)\s*<(.*?)>$/);
              if (match) {
                senderName = match[1].replace(/['"]/g, '');
                senderEmail = match[2];
              }

              return (
                <div key={email.id} style={{
                  padding: '16px 20px',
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
                  e.currentTarget.style.borderColor = isDarkMode ? '#6366F1' : '#B88E10';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = colors.border;
                }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: colors.text }}>
                        {email.subject}
                      </span>
                      <span style={{ fontSize: '12px', color: colors.subText }}>
                        From: {senderName} {senderEmail ? `<${senderEmail}>` : ''}
                      </span>
                    </div>
                    <span style={{ fontSize: '12px', color: colors.subText, whiteSpace: 'nowrap' }}>
                      {timeStr}
                    </span>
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
                    lineHeight: '1.4'
                  }}>
                    {email.snippet}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Calendar View
  if (activeNav === 'calendar') {
    return (
      <CalendarWorkspace
        isDarkMode={isDarkMode}
        colors={colors}
        calendarEvents={calendarEvents}
        isLoadingCalendar={isLoadingCalendar}
        calendarError={calendarError}
        calendarConnectUrl={calendarConnectUrl}
        onRefetchCalendar={onRefetchCalendar}
        onSaveCalendarEvent={onSaveCalendarEvent}
      />
    );
  }

  return null;
}


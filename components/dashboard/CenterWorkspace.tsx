import React from 'react';
import CategoryTabs, { Category } from './CategoryTabs';
import CalendarWorkspace from './CalendarWorkspace';
import ZoomWorkspace from './ZoomWorkspace';
import DailyBriefWorkspace from './DailyBriefWorkspace';
import ComposeEmailPanel from './ComposeEmailPanel';
import { EmailBody } from './EmailBody';
import { TRIAGE_BADGE_STYLES } from '@/lib/triage-styles';
import type { TriagePriority } from '@/lib/webhook-schemas';
import { parseSenderDisplayName, isEmailUnread } from './sidebarStyles';
import { 
  Mail, 
  Sparkles, 
  ChevronLeft,
  RefreshCw,
  PenLine,
} from 'lucide-react';

// --- Email entity/HTML entity helpers (from prompt) ---
function decodeHtmlEntities(text?: string): string {
  if (!text) return '';
  return text
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(dec));
}

function sanitizeEmailHtml(html: string): string {
  // Remove script tags and content
  let clean = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // Remove on* event handlers
  clean = clean.replace(/\s*on\w+="[^"]*"/gi, '');
  clean = clean.replace(/\s*on\w+='[^']*'/gi, '');
  // Remove javascript: links
  clean = clean.replace(/href="javascript:[^"]*"/gi, 'href="#"');
  // Remove style tags that might break layout (keep inline styles)
  clean = clean.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  return clean;
}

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

interface DashboardEmail {
  id?: string;
  subject?: string;
  from: string;
  to?: string;
  snippet?: string;
  body?: string;
  date: string;
  category?: string;
  labelIds?: string[];
  triagePriority?: TriagePriority | string | null;
  threadId?: string;
}

interface SelectedEmailState {
  email: DashboardEmail;
  activeWorkspace: string;
  activeNav: string | null;
  activeChannel: string | null;
}

interface CenterWorkspaceProps {
  activeNav: string | null;
  activeChannel: string | null;
  activeWorkspace?: string;
  userEmail?: string;
  activeCategoryTab?: Category;
  setActiveCategoryTab?: (category: Category) => void;
  isDarkMode: boolean;
  emails?: DashboardEmail[];
  isLoadingEmails?: boolean;
  emailError?: string | null;
  gmailConnectUrl?: string | null;
  onRefetchEmails?: () => void;
  onSendMessage?: (prompt: string) => void;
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
  }) => Promise<unknown>;
  isZoomConnected?: boolean;
  isFirefliesConnected?: boolean;
  onConnectZoom?: () => void;
  onConnectFireflies?: () => void;
  tenantId?: string;
  selectedThreadId?: string | null;
  onThreadSelect?: (threadId: string | null) => void;
  selectedEmailIds?: string[];
  onToggleEmailSelect?: (id: string, shiftKey?: boolean) => void;
  onArchiveEmails?: (ids: string[]) => Promise<void>;
  onSnoozeEmail?: (id: string) => Promise<void>;
  composeOpen?: boolean;
  onComposeOpenChange?: (open: boolean) => void;
  calendarDateFromUrl?: string | null;
}

export default function CenterWorkspace({
  activeNav,
  activeChannel,
  activeWorkspace = 'inbox',
  userEmail = '',
  activeCategoryTab,
  setActiveCategoryTab,
  isDarkMode,
  emails = [],
  isLoadingEmails = false,
  emailError = null,
  gmailConnectUrl = null,
  onRefetchEmails,
  onSendMessage,
  calendarEvents = [],
  isLoadingCalendar = false,
  calendarError = null,
  calendarConnectUrl = null,
  onRefetchCalendar,
  onSaveCalendarEvent,
  isZoomConnected = false,
  isFirefliesConnected = false,
  onConnectZoom,
  onConnectFireflies,
  tenantId,
  selectedThreadId,
  onThreadSelect,
  selectedEmailIds = [],
  onToggleEmailSelect,
  onArchiveEmails,
  onSnoozeEmail,
  composeOpen,
  onComposeOpenChange,
  calendarDateFromUrl,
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

  const [selectedEmailState, setSelectedEmailState] = React.useState<SelectedEmailState | null>(null);
  const [showComposeDraft, setShowComposeDraft] = React.useState(false);
  const composeToRef = React.useRef<HTMLInputElement>(null);

  const setComposeOpen = (open: boolean) => {
    setShowComposeDraft(open);
    onComposeOpenChange?.(open);
  };

  React.useEffect(() => {
    if (composeOpen) setShowComposeDraft(true);
  }, [composeOpen]);

  React.useEffect(() => {
    if (showComposeDraft && composeToRef.current) {
      composeToRef.current.focus();
    }
  }, [showComposeDraft]);

  React.useEffect(() => {
    setComposeOpen(false);
  }, [activeWorkspace, activeNav, activeChannel]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!selectedThreadId || !emails.length) return;
    const match = emails.find((e) => e.id === selectedThreadId || e.threadId === selectedThreadId);
    if (match) {
      setSelectedEmailState({
        email: match,
        activeWorkspace,
        activeNav,
        activeChannel,
      });
    }
  }, [selectedThreadId, emails, activeWorkspace, activeNav, activeChannel]);

  const selectedEmail =
    selectedEmailState?.activeWorkspace === activeWorkspace &&
    selectedEmailState?.activeNav === activeNav &&
    selectedEmailState?.activeChannel === activeChannel
      ? selectedEmailState.email
      : null;

  const [detailedEmail, setDetailedEmail] = React.useState<DashboardEmail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = React.useState(false);

  React.useEffect(() => {
    if (!selectedEmail) {
      setDetailedEmail(null);
      setIsLoadingDetail(false);
      return;
    }

    const alreadyHydrated =
      selectedEmail.body &&
      selectedEmail.snippet &&
      selectedEmail.body !== selectedEmail.snippet;

    if (alreadyHydrated) {
      setDetailedEmail(selectedEmail);
      setIsLoadingDetail(false);
      return;
    }

    let active = true;
    setIsLoadingDetail(true);

    const token = localStorage.getItem('token');
    fetch(`/api/corsair/gmail/${selectedEmail.id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          if (data.success && data.email) {
            setDetailedEmail(data.email);
          } else {
            setDetailedEmail(selectedEmail);
          }
        }
      })
      .catch((err) => {
        console.error('Error fetching full email details:', err);
        if (active) {
          setDetailedEmail(selectedEmail);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingDetail(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedEmail]);

  // Client-side filtering based on active workspace folder
  const filteredEmails = React.useMemo(() => {
    if (activeWorkspace === 'inbox') {
      const userEmailLower = userEmail.toLowerCase();
      return emails.filter(email => {
        const from = email.from || '';
        const fromLower = from.toLowerCase();
        if (userEmailLower && fromLower.includes(userEmailLower)) return false;
        return true;
      });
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
  if (
    (activeNav !== 'inbox' && activeNav !== 'calendar' && activeNav !== 'zoom' && activeNav !== 'daily-brief') || 
    (activeNav === 'inbox' && activeChannel !== 'email')
  ) {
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

    if (showComposeDraft) {
      return (
        <ComposeEmailPanel
          isDarkMode={isDarkMode}
          userEmail={userEmail}
          tenantId={tenantId ?? 'default'}
          onClose={() => setComposeOpen(false)}
        />
      );
    }

    if (selectedEmail) {
      let detailTimeStr = 'Some time ago';
      try {
        const mailDate = new Date(selectedEmail.date);
        detailTimeStr = mailDate.toLocaleString(undefined, { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        });
      } catch {
        // Ignore
      }

      return (
        <div style={{ flex: 1, padding: '32px', height: '100%', overflowY: 'auto' }}>
          {/* Back Button */}
          <button
            onClick={() => {
              setSelectedEmailState(null);
              onThreadSelect?.(null);
            }}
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
            Back to {activeWorkspace}
          </button>

          {/* Detail Card Container */}
          <div style={{
            backgroundColor: colors.cardBg,
            border: `1px solid ${colors.border}`,
            borderRadius: '16px',
            padding: '32px',
            boxShadow: isDarkMode ? 'none' : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}>
            {/* Subject Line */}
            <h1 style={{
              fontSize: '24px',
              fontWeight: 700,
              color: colors.text,
              margin: 0,
              lineHeight: 1.3,
            }}>
              {decodeHtmlEntities(selectedEmail.subject)}
            </h1>

            {/* Metadata */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '16px',
              borderRadius: '10px',
              background: isDarkMode ? '#1a1b1e' : '#eae5db',
              fontSize: '13px',
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontWeight: 600, color: colors.text, width: '45px' }}>From:</span>
                <span style={{ color: colors.text }}>{selectedEmail.from}</span>
              </div>
              {selectedEmail.to && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ fontWeight: 600, color: colors.text, width: '45px' }}>To:</span>
                  <span style={{ color: colors.text }}>{selectedEmail.to}</span>
                </div>
              )}
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontWeight: 600, color: colors.text, width: '45px' }}>Date:</span>
                <span style={{ color: colors.text }}>{detailTimeStr}</span>
              </div>
            </div>

            {/* Body (with HTML handling) */}
            {isLoadingDetail ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '8px 0' }}>
                <div style={{ width: '100%', height: '14px', borderRadius: '4px', backgroundColor: colors.iconBg, opacity: 0.6 }} />
                <div style={{ width: '95%', height: '14px', borderRadius: '4px', backgroundColor: colors.iconBg, opacity: 0.6 }} />
                <div style={{ width: '90%', height: '14px', borderRadius: '4px', backgroundColor: colors.iconBg, opacity: 0.6 }} />
                <div style={{ width: '45%', height: '14px', borderRadius: '4px', backgroundColor: colors.iconBg, opacity: 0.6 }} />
              </div>
            ) : (
              <EmailBody
                email={detailedEmail || selectedEmail}
                colors={colors}
                isDarkMode={isDarkMode}
              />
            )}

            {/* Divider */}
            <div style={{ height: '1px', background: colors.border }} />

            {/* AI Quick Actions */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}>
              <h3 style={{
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: isDarkMode ? '#94A3B8' : '#615E56',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                <Sparkles size={14} style={{ color: colors.subText }} />
                Engram AI Assistant Actions
              </h3>
              <div style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
              }}>
                <button
                  onClick={() => {
                    onSendMessage?.(`Summarize this email from "${selectedEmail.from}" with subject "${decodeHtmlEntities(selectedEmail.subject)}".`);
                  }}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                    border: `1px solid ${isDarkMode ? '#2A2B2E' : '#DDD9D0'}`,
                    color: isDarkMode ? '#cbd5e1' : '#374151',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = isDarkMode ? '#4B5563' : '#9CA3AF';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = isDarkMode ? '#2A2B2E' : '#DDD9D0';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Summarize with AI
                </button>

                <button
                  onClick={() => {
                    onSendMessage?.(`Draft a response to this email from "${selectedEmail.from}" with subject "${decodeHtmlEntities(selectedEmail.subject)}". Context: ${decodeHtmlEntities(selectedEmail.body || selectedEmail.snippet)}`);
                  }}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                    border: `1px solid ${isDarkMode ? '#2A2B2E' : '#DDD9D0'}`,
                    color: isDarkMode ? '#cbd5e1' : '#374151',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = isDarkMode ? '#4B5563' : '#9CA3AF';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = isDarkMode ? '#2A2B2E' : '#DDD9D0';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Draft Reply via AI
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: '32px', height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Mail size={24} style={{ color: colors.text }} />
            <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text, textTransform: 'capitalize' }}>
              {activeWorkspace === 'inbox' ? 'Inbox' : activeWorkspace}
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {onRefetchEmails && (
              <button
                onClick={onRefetchEmails}
                disabled={isLoadingEmails}
                title="Refresh emails"
                style={{
                  background: 'transparent',
                  border: `1px solid ${colors.border}`,
                  borderRadius: '8px',
                  color: colors.subText,
                  cursor: isLoadingEmails ? 'not-allowed' : 'pointer',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s ease, color 0.2s ease, border-color 0.2s ease',
                  opacity: isLoadingEmails ? 0.6 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!isLoadingEmails) {
                    e.currentTarget.style.background = colors.iconBg;
                    e.currentTarget.style.color = colors.text;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = colors.subText;
                }}
              >
                <RefreshCw size={16} className={isLoadingEmails ? 'animate-spin' : ''} />
              </button>
            )}
            <button
              onClick={() => setComposeOpen(true)}
              title="New draft"
              style={{
                background: isDarkMode ? 'rgba(249, 115, 22, 0.12)' : 'rgba(234, 88, 12, 0.1)',
                border: `1px solid ${isDarkMode ? 'rgba(249, 115, 22, 0.3)' : 'rgba(234, 88, 12, 0.25)'}`,
                borderRadius: '8px',
                color: isDarkMode ? '#F97316' : '#EA580C',
                cursor: 'pointer',
                height: '36px',
                padding: '0 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'background 0.2s ease, transform 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = isDarkMode ? 'rgba(249, 115, 22, 0.2)' : 'rgba(234, 88, 12, 0.16)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = isDarkMode ? 'rgba(249, 115, 22, 0.12)' : 'rgba(234, 88, 12, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <PenLine size={15} />
              Draft
            </button>
          </div>
        </div>

        {activeWorkspace === 'inbox' && (
          <CategoryTabs
            activeTab={(activeCategoryTab as Category) || 'primary'}
            onChange={(cat) => setActiveCategoryTab?.(cat)}
            isDarkMode={isDarkMode}
            disabled={isLoadingEmails}
          />
        )}
        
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
                backgroundColor: '#1F2937',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#374151'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1F2937'}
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
              <p style={{ fontSize: '13px', color: colors.subText, margin: 0, maxWidth: '320px', lineHeight: 1.5 }}>
                {activeWorkspace === 'inbox'
                  ? 'Press c to compose · e to archive · s to snooze · ⌘K for commands'
                  : activeWorkspace === 'drafts' ? 'Write a new email or ask the AI agent to draft one.' :
                 activeWorkspace === 'sent' ? 'Messages you send will appear here.' :
                 activeWorkspace === 'spam' ? 'Spam messages are deleted automatically after 30 days.' :
                 activeWorkspace === 'trash' ? 'Delete messages to move them to trash.' : 'No emails found.'}
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {selectedEmailIds.length > 0 && onArchiveEmails && (
              <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
                <button
                  type="button"
                  onClick={() => onArchiveEmails(selectedEmailIds)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.iconBg,
                    color: colors.text,
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Archive {selectedEmailIds.length} selected
                </button>
              </div>
            )}
            {filteredEmails.map((email) => {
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
              } catch {
                // Ignore
              }

              const senderName = parseSenderDisplayName(email.from);
              const unread = isEmailUnread(email.labelIds);
              const triageKey = (email.triagePriority || email.category) as TriagePriority | undefined;
              const triage = triageKey && TRIAGE_BADGE_STYLES[triageKey as TriagePriority]
                ? TRIAGE_BADGE_STYLES[triageKey as TriagePriority]
                : null;
              const emailId = email.id || '';
              const isSelected = selectedEmailIds.includes(emailId);

              return (
                <div key={email.id} style={{
                  padding: '14px 16px',
                  borderRadius: '12px',
                  backgroundColor: isSelected ? (isDarkMode ? '#252629' : '#EAE5DB') : colors.cardBg,
                  border: `1px solid ${isSelected ? (isDarkMode ? '#F97316' : '#EA580C') : colors.border}`,
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '10px',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s, background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.borderColor = isDarkMode ? 'rgba(249, 115, 22, 0.35)' : 'rgba(234, 88, 12, 0.35)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.borderColor = colors.border;
                }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('input[type=checkbox]')) return;
                  setSelectedEmailState({
                    email,
                    activeWorkspace,
                    activeNav,
                    activeChannel,
                  });
                  onThreadSelect?.(email.id || email.threadId || null);
                }}
                >
                {onToggleEmailSelect && (
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      onToggleEmailSelect(emailId, (e.nativeEvent as MouseEvent).shiftKey);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Select email from ${senderName}`}
                    style={{ marginTop: '4px', accentColor: isDarkMode ? '#F97316' : '#EA580C' }}
                  />
                )}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                  {/* Line 1: sender + time */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                      {unread && (
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            backgroundColor: isDarkMode ? '#F97316' : '#EA580C',
                            flexShrink: 0,
                          }}
                          aria-label="Unread"
                        />
                      )}
                      <span style={{
                        fontSize: '13px',
                        fontWeight: unread ? 600 : 500,
                        color: colors.text,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {senderName}
                      </span>
                      {triage && triageKey !== 'primary' && (
                        <span style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: triage.bg,
                          color: triage.color,
                          flexShrink: 0,
                        }}>
                          {triage.label}
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: '12px', color: colors.subText, whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {timeStr}
                    </span>
                  </div>
                  {/* Line 2: subject */}
                  <span style={{
                    fontSize: '14px',
                    fontWeight: unread ? 600 : 500,
                    color: colors.text,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    paddingLeft: unread ? 15 : 0,
                  }}>
                    {decodeHtmlEntities(email.subject) || '(No subject)'}
                  </span>
                  {/* Line 3: preview */}
                  <p style={{
                    fontSize: '13px',
                    color: colors.subText,
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    lineHeight: '1.4',
                    paddingLeft: unread ? 15 : 0,
                  }}>
                    {decodeHtmlEntities(email.snippet)}
                  </p>
                </div>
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
        initialDate={calendarDateFromUrl || undefined}
      />
    );
  }
  // Zoom View
  if (activeNav === 'zoom') {
    return (
      <ZoomWorkspace
        isDarkMode={isDarkMode}
        colors={colors}
        isZoomConnected={!!isZoomConnected}
        isFirefliesConnected={!!isFirefliesConnected}
        onConnectZoom={onConnectZoom || (() => {})}
        onConnectFireflies={onConnectFireflies || (() => {})}
        tenantId={tenantId || ''}
        onSendMessage={onSendMessage}
      />
    );
  }

  if (activeNav === 'daily-brief') {
    return (
      <DailyBriefWorkspace
        isDarkMode={isDarkMode}
        tenantId={tenantId ?? 'default'}
      />
    );
  }

  return null;
}

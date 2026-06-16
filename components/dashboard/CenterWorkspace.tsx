import React from 'react';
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
            <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.text }}>Emails</h2>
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
        ) : emails.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '80px 20px',
            color: colors.subText,
            textAlign: 'center',
            gap: '12px',
            marginTop: '12px',
          }}>
            <Mail size={36} style={{ strokeWidth: 1.5, opacity: 0.6 }} />
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.text, margin: '0 0 4px 0' }}>Your inbox is empty</h3>
              <p style={{ fontSize: '13px', color: colors.subText, margin: 0 }}>No emails found in this folder.</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {emails.map((email: any) => {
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
    // 1. Calendar state hooks
    const [currentDate, setCurrentDate] = React.useState(new Date());
    const [selectedDay, setSelectedDay] = React.useState<Date | null>(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [searchEventQuery, setSearchEventQuery] = React.useState('');
    const [eventForm, setEventForm] = React.useState({
      title: '',
      startTime: '09:30',
      endTime: '10:30',
      description: '',
      guests: '',
      location: '',
    });
    const [isSaving, setIsSaving] = React.useState(false);
    const [saveError, setSaveError] = React.useState<string | null>(null);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const formattedMonthYear = `${monthNames[month]} ${year}`;

    // Get first day of the month (0 = Sun, 1 = Mon, ..., 6 = Sat)
    const firstDayIndex = new Date(year, month, 1).getDay();
    // Get total days in the month
    const totalDays = new Date(year, month + 1, 0).getDate();
    // Get total days in previous month
    const prevMonthTotalDays = new Date(year, month, 0).getDate();

    const gridDays: { date: Date; isCurrentMonth: boolean }[] = [];

    // Padding days from previous month
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      gridDays.push({
        date: new Date(year, month - 1, prevMonthTotalDays - i),
        isCurrentMonth: false,
      });
    }

    // Days of current month
    for (let i = 1; i <= totalDays; i++) {
      gridDays.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // Padding days from next month to complete 6 rows (42 days)
    const remaining = 42 - gridDays.length;
    for (let i = 1; i <= remaining; i++) {
      gridDays.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    const handlePrevMonth = () => {
      setCurrentDate(new Date(year, month - 1, 1));
    };

    const handleNextMonth = () => {
      setCurrentDate(new Date(year, month + 1, 1));
    };

    const handleToday = () => {
      setCurrentDate(new Date());
    };

    const isToday = (date: Date) => {
      const today = new Date();
      return date.getFullYear() === today.getFullYear() &&
             date.getMonth() === today.getMonth() &&
             date.getDate() === today.getDate();
    };

    const isEventOnDay = (event: CalendarEvent, date: Date) => {
      const start = event.start?.dateTime || event.start?.date;
      if (!start) return false;
      const eventDate = new Date(start);
      return eventDate.getFullYear() === date.getFullYear() &&
             eventDate.getMonth() === date.getMonth() &&
             eventDate.getDate() === date.getDate();
    };

    // Filter events by query
    const filteredEvents = calendarEvents.filter((event: CalendarEvent) => {
      if (!searchEventQuery) return true;
      const title = (event.summary || event.title || '').toLowerCase();
      const desc = (event.description || '').toLowerCase();
      const query = searchEventQuery.toLowerCase();
      return title.includes(query) || desc.includes(query);
    });

    const getEventBgColor = (index: number) => {
      const bgColors = [
        'rgba(99, 102, 241, 0.12)', // Indigo
        'rgba(16, 185, 129, 0.12)', // Emerald
        'rgba(245, 158, 11, 0.12)', // Amber
        'rgba(239, 68, 68, 0.12)',   // Rose
        'rgba(59, 130, 246, 0.12)',  // Blue
      ];
      return bgColors[index % bgColors.length];
    };

    const getEventTextColor = (index: number) => {
      const darkColors = ['#818CF8', '#34D399', '#FBBF24', '#F87171', '#60A5FA'];
      const lightColors = ['#4F46E5', '#059669', '#D97706', '#DC2626', '#2563EB'];
      return isDarkMode
        ? darkColors[index % darkColors.length]
        : lightColors[index % lightColors.length];
    };

    const getEventBorderLeft = (index: number) => {
      const colorsList = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#3B82F6'];
      return `3px solid ${colorsList[index % colorsList.length]}`;
    };

    const handleDayClick = (day: Date) => {
      setSelectedDay(day);
      setIsModalOpen(true);
    };

    const handleModalClose = () => {
      setIsModalOpen(false);
      setSelectedDay(null);
      setEventForm({
        title: '',
        startTime: '09:30',
        endTime: '10:30',
        description: '',
        guests: '',
        location: '',
      });
      setSaveError(null);
    };

    const handleSaveEventSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedDay || !eventForm.title || !onSaveCalendarEvent) return;

      setIsSaving(true);
      setSaveError(null);
      try {
        const constructDateTime = (date: Date, timeStr: string) => {
          const [hours, minutes] = timeStr.split(':').map(Number);
          const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
          targetDate.setHours(hours, minutes, 0, 0);
          return targetDate.toISOString();
        };

        const startTimeISO = constructDateTime(selectedDay, eventForm.startTime);
        const endTimeISO = constructDateTime(selectedDay, eventForm.endTime);
        
        const attendees = eventForm.guests
          ? eventForm.guests.split(',').map(email => email.trim()).filter(Boolean)
          : [];

        await onSaveCalendarEvent({
          title: eventForm.title,
          description: eventForm.description,
          startTime: startTimeISO,
          endTime: endTimeISO,
          attendees,
          location: eventForm.location,
        });

        handleModalClose();
      } catch (err: any) {
        setSaveError(err.message || 'Failed to save event');
      } finally {
        setIsSaving(false);
      }
    };

    const handleConnectCalendar = () => {
      if (calendarConnectUrl) {
        window.open(calendarConnectUrl, 'corsair-oauth-calendar', 'width=620,height=720,left=200,top=100');
      } else {
        window.location.hash = 'integrations';
      }
    };

    return (
      <div style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        backgroundColor: colors.bg,
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* INNER LEFT SIDEBAR (supiyarcalendar style) */}
        <div style={{
          width: '240px',
          borderRight: `1px solid ${colors.border}`,
          backgroundColor: isDarkMode ? '#1C1D21' : '#F2EFE9',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          flexShrink: 0,
        }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: colors.text, margin: '0 0 16px 0' }}>Calendar</h3>
            
            {/* Search events */}
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                type="text"
                placeholder="Search event..."
                value={searchEventQuery}
                onChange={(e) => setSearchEventQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 32px',
                  borderRadius: '8px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: isDarkMode ? '#252629' : '#FFFFFF',
                  color: colors.text,
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
              <Search size={14} style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: colors.subText,
              }} />
            </div>
          </div>

          {/* Mini Calendar Widget */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '0 4px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: colors.text }}>{monthNames[month]}</span>
              <span style={{ fontSize: '11px', color: colors.subText }}>{year}</span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '4px',
              textAlign: 'center',
              fontSize: '10px',
              color: colors.subText,
            }}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} style={{ fontWeight: 600, padding: '2px 0' }}>{d}</div>
              ))}
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div key={`p-${i}`} style={{ opacity: 0.3 }}>{prevMonthTotalDays - firstDayIndex + 1 + i}</div>
              ))}
              {Array.from({ length: totalDays }).map((_, i) => {
                const dayNum = i + 1;
                const isSelectedToday = isToday(new Date(year, month, dayNum));
                return (
                  <div
                    key={`d-${dayNum}`}
                    style={{
                      padding: '2px 0',
                      borderRadius: '4px',
                      backgroundColor: isSelectedToday ? '#6366F1' : 'transparent',
                      color: isSelectedToday ? '#FFFFFF' : colors.text,
                      fontWeight: isSelectedToday ? 'bold' : 'normal',
                    }}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Calendars checklist */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: colors.subText, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
              My Calendars
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: colors.text }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: '#6366F1' }} />
                <span>Primary Calendar</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: '#10B981' }} />
                <span>Birthdays</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: '#F59E0B' }} />
                <span>Holidays</span>
              </label>
            </div>
          </div>

          <button
            onClick={handleToday}
            style={{
              marginTop: 'auto',
              width: '100%',
              padding: '8px 12px',
              borderRadius: '8px',
              backgroundColor: colors.iconBg,
              border: `1px solid ${colors.border}`,
              color: colors.text,
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isDarkMode ? '#333' : '#E0DCD4'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.iconBg}
          >
            Go to Today
          </button>
        </div>

        {/* MAIN CALENDAR AREA */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
        }}>
          {/* Header Navigation */}
          <div style={{
            height: '64px',
            borderBottom: `1px solid ${colors.border}`,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: colors.text, margin: 0 }}>
                {formattedMonthYear}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  onClick={handlePrevMonth}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    color: colors.text,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.iconBg}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={handleNextMonth}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    color: colors.text,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.iconBg}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* View selection tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: colors.iconBg, padding: '3px', borderRadius: '8px' }}>
              {['Day', 'Week', 'Month'].map((tab) => (
                <button
                  key={tab}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: tab === 'Month' ? (isDarkMode ? '#2A2B2E' : '#FFFFFF') : 'transparent',
                    color: colors.text,
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: tab === 'Month' ? 'default' : 'pointer',
                    boxShadow: tab === 'Month' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Loader or Connect calendar states */}
          {isLoadingCalendar ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.subText }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <Calendar size={36} className="animate-pulse" style={{ opacity: 0.6 }} />
                <span style={{ fontSize: '13px' }}>Syncing Google Calendar...</span>
              </div>
            </div>
          ) : calendarError === "Calendar not connected" ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
              <div style={{
                maxWidth: '360px',
                textAlign: 'center',
                padding: '40px 24px',
                borderRadius: '16px',
                backgroundColor: colors.cardBg,
                border: `1px solid ${colors.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px'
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
                  <Calendar size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: '0 0 6px 0' }}>Connect Calendar</h3>
                  <p style={{ fontSize: '13px', color: colors.subText, margin: 0, lineHeight: 1.5 }}>
                    Connect your Google Calendar to sync meetings and schedule team sessions directly from the workspace.
                  </p>
                </div>
                <button
                  onClick={handleConnectCalendar}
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
                  Connect Google Calendar
                </button>
              </div>
            </div>
          ) : (
            /* Main 7x6 Calendar Grid */
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              padding: '16px 24px 24px',
              overflow: 'hidden',
            }}>
              {/* Day names */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                textAlign: 'center',
                marginBottom: '8px',
                fontSize: '12px',
                fontWeight: 600,
                color: colors.subText,
              }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} style={{ paddingBottom: '4px' }}>{d}</div>
                ))}
              </div>

              {/* Grid cell matrix */}
              <div style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gridTemplateRows: 'repeat(6, 1fr)',
                borderTop: `1px solid ${colors.border}`,
                borderLeft: `1px solid ${colors.border}`,
              }}>
                {gridDays.map((cell, idx) => {
                  const dayNum = cell.date.getDate();
                  const isCurrent = cell.isCurrentMonth;
                  const isCellToday = isToday(cell.date);
                  
                  // Filter events on this specific date
                  const dayEvents = filteredEvents.filter(evt => isEventOnDay(evt, cell.date));

                  return (
                    <div
                      key={idx}
                      onClick={() => handleDayClick(cell.date)}
                      style={{
                        borderRight: `1px solid ${colors.border}`,
                        borderBottom: `1px solid ${colors.border}`,
                        padding: '6px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        backgroundColor: isCurrent 
                          ? (isCellToday ? (isDarkMode ? '#1e1f24' : '#F9F8F6') : colors.cardBg)
                          : (isDarkMode ? '#18191B' : '#E8E5DC'),
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = isDarkMode ? '#2A2B2E' : '#DDD9D0';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = isCurrent 
                          ? (isCellToday ? (isDarkMode ? '#1e1f24' : '#F9F8F6') : colors.cardBg)
                          : (isDarkMode ? '#18191B' : '#E8E5DC');
                      }}
                    >
                      {/* Day Number badge */}
                      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          fontWeight: isCellToday ? 'bold' : 500,
                          backgroundColor: isCellToday ? '#6366F1' : 'transparent',
                          color: isCellToday 
                            ? '#FFFFFF' 
                            : (isCurrent ? colors.text : (isDarkMode ? '#4E5057' : '#9E9A92')),
                        }}>
                          {dayNum}
                        </div>
                      </div>

                      {/* Events wrapper */}
                      <div style={{
                        flex: 1,
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '3px',
                      }} className="mini-scrollbar">
                        {dayEvents.slice(0, 3).map((event: CalendarEvent, eIdx: number) => {
                          const eventTitle = event.summary || event.title || 'Meeting';
                          
                          // Format start time
                          let startTimeLabel = '';
                          try {
                            const startStr = event.start?.dateTime;
                            if (startStr) {
                              const sDate = new Date(startStr);
                              startTimeLabel = sDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
                            }
                          } catch (_) {}

                          return (
                            <div
                              key={event.id || eIdx}
                              title={`${eventTitle}${event.description ? `\n\n${event.description}` : ''}`}
                              style={{
                                padding: '3px 6px',
                                borderRadius: '4px',
                                fontSize: '10px',
                                fontWeight: 600,
                                backgroundColor: getEventBgColor(eIdx),
                                color: getEventTextColor(eIdx),
                                borderLeft: getEventBorderLeft(eIdx),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '4px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                                {eventTitle}
                              </span>
                              {startTimeLabel && (
                                <span style={{ fontSize: '9px', opacity: 0.8 }}>
                                  {startTimeLabel}
                                </span>
                              )}
                            </div>
                          );
                        })}
                        {dayEvents.length > 3 && (
                          <div style={{ fontSize: '9px', fontWeight: 600, color: colors.subText, paddingLeft: '4px' }}>
                            + {dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* NEW EVENT DIALOG (MODAL OVERLAY) */}
        {isModalOpen && selectedDay && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999
          }}>
            <form
              onSubmit={handleSaveEventSubmit}
              style={{
                width: '420px',
                borderRadius: '16px',
                backgroundColor: isDarkMode ? '#1E2024' : '#FFFFFF',
                border: `1px solid ${colors.border}`,
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              {/* Modal Title */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${colors.border}`, paddingBottom: '12px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: 0 }}>
                  New event
                </h3>
                <button
                  type="button"
                  onClick={handleModalClose}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: colors.subText,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {saveError && (
                <div style={{ fontSize: '13px', color: '#EF4444', backgroundColor: 'rgba(239, 68, 68, 0.08)', padding: '8px 12px', borderRadius: '6px' }}>
                  {saveError}
                </div>
              )}

              {/* Title input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <input
                  type="text"
                  placeholder="Event name"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: isDarkMode ? '#252629' : '#FFFFFF',
                    color: colors.text,
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Day selection description info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: colors.subText }}>
                <Calendar size={15} />
                <span>
                  {selectedDay.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>

              {/* Times input */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 600, color: colors.subText }}>Start Time</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type="time"
                      value={eventForm.startTime}
                      onChange={(e) => setEventForm(prev => ({ ...prev, startTime: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: `1px solid ${colors.border}`,
                        backgroundColor: isDarkMode ? '#252629' : '#FFFFFF',
                        color: colors.text,
                        fontSize: '13px',
                        outline: 'none',
                      }}
                    />
                    <Clock size={13} style={{ position: 'absolute', right: '8px', color: colors.subText, pointerEvents: 'none' }} />
                  </div>
                </div>
                
                <span style={{ alignSelf: 'flex-end', paddingBottom: '8px', color: colors.subText }}>→</span>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 600, color: colors.subText }}>End Time</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type="time"
                      value={eventForm.endTime}
                      onChange={(e) => setEventForm(prev => ({ ...prev, endTime: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: `1px solid ${colors.border}`,
                        backgroundColor: isDarkMode ? '#252629' : '#FFFFFF',
                        color: colors.text,
                        fontSize: '13px',
                        outline: 'none',
                      }}
                    />
                    <Clock size={13} style={{ position: 'absolute', right: '8px', color: colors.subText, pointerEvents: 'none' }} />
                  </div>
                </div>
              </div>

              {/* Location Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 600, color: colors.subText }}>Location</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Add location (e.g. Zoom / Google Meet)"
                    value={eventForm.location}
                    onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
                      borderRadius: '8px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: isDarkMode ? '#252629' : '#FFFFFF',
                      color: colors.text,
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                  <MapPin size={13} style={{ position: 'absolute', left: '10px', color: colors.subText }} />
                </div>
              </div>

              {/* Guests Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 600, color: colors.subText }}>Guests</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Guests email (comma-separated)"
                    value={eventForm.guests}
                    onChange={(e) => setEventForm(prev => ({ ...prev, guests: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
                      borderRadius: '8px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: isDarkMode ? '#252629' : '#FFFFFF',
                      color: colors.text,
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                  <Users size={13} style={{ position: 'absolute', left: '10px', color: colors.subText }} />
                </div>
              </div>

              {/* Description Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 600, color: colors.subText }}>Description</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start' }}>
                  <textarea
                    placeholder="Event description"
                    rows={3}
                    value={eventForm.description}
                    onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
                      borderRadius: '8px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: isDarkMode ? '#252629' : '#FFFFFF',
                      color: colors.text,
                      fontSize: '13px',
                      outline: 'none',
                      resize: 'none',
                    }}
                  />
                  <AlignLeft size={13} style={{ position: 'absolute', left: '10px', top: '10px', color: colors.subText }} />
                </div>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: `1px solid ${colors.border}`, paddingTop: '16px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={handleModalClose}
                  disabled={isSaving}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    backgroundColor: colors.iconBg,
                    border: `1px solid ${colors.border}`,
                    color: colors.text,
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: '#6366F1',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: isSaving ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {isSaving && <Loader2 size={13} className="animate-spin" />}
                  <span>{isSaving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return null;
}


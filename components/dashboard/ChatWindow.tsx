'use client';

import React, { useEffect, useRef } from 'react';
import { 
  Plus, 
  Menu,
  ChevronDown,
  Mail,
  MoreHorizontal,
  Sparkles,
  ArrowUpDown,
  Cpu,
  Loader2,
  Check,
  MessageSquare,
  ArrowUpRight
} from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  connections?: { from: string; to: string }[];
  isInsight?: boolean;
}

interface ChatWindowProps {
  messages: ChatMessage[];
  selectedMemoryTitle: string | null;
  thinkingState: {
    isThinking: boolean;
    step: 0 | 1 | 2 | 3 | 4;
    progress: number;
    query: string;
  };
  onClickTemplate: (prompt: string) => void;
  onNewThought: () => void;
  isDarkMode: boolean;
  onToggleSidebar?: () => void;
  isMobile?: boolean;
  userName?: string;
  userInitials?: string;
}

export default function ChatWindow({
  messages,
  selectedMemoryTitle,
  thinkingState,
  onClickTemplate,
  onNewThought,
  isDarkMode,
  onToggleSidebar,
  isMobile,
  userName = 'Sarah Mitchell',
  userInitials = 'SM',
}: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const colors = isDarkMode ? {
    bg: '#141517',            // Darker grey background
    headerBg: '#1A1B1E',      // Soft dark grey header
    border: '#2A2B2E',
    badgeBg: '#252629',
    userBubbleBg: '#202124',
    userBubbleBorder: '#2A2B2E',
    aiBubbleBg: '#252629',
    aiBubbleBorder: '#6366F1',
    text: '#E2E8F0',
    titleText: '#F8FAFC',
    subtitleText: '#94A3B8',
    templateBg: '#252629',
    templateBorder: '#2A2B2E',
    labelText: '#CBD5E1',
    inactiveIcon: '#94A3B8',
  } : {
    bg: '#EFECE6',            // Warm light beige background
    headerBg: '#F7F5F0',      // Soft beige header
    border: '#DFDAD0',
    badgeBg: '#EAE5DB',
    userBubbleBg: '#FFFFFF',
    userBubbleBorder: '#DDD9D0',
    aiBubbleBg: '#ECE8E1',    // Soft warm beige
    aiBubbleBorder: '#C7D2FE',
    text: '#2D2B26',
    titleText: '#2D2B26',
    subtitleText: '#615E56',
    templateBg: '#FFFFFF',
    templateBorder: '#DDD9D0',
    labelText: '#374151',
    inactiveIcon: '#9CA3AF',
  };

  const dynamicTemplates = [
    {
      title: 'Gmail context scan',
      text: 'What did the investor say about our pricing strategy?',
      color: '#3B82F6',
      bg: colors.templateBg,
    },
    {
      title: 'Zoom meeting transcripts',
      text: 'Extract action items from my last Zoom call',
      color: '#8B5CF6',
      bg: colors.templateBg,
    },
    {
      title: 'Notion workspace roadmaps',
      text: 'Summarize updates in Notion project roadmap',
      color: '#F97316',
      bg: colors.templateBg,
    },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinkingState.isThinking, thinkingState.step, thinkingState.progress]);

  const getSearchSourceStatus = (sourceName: string, minProgress: number) => {
    const isCompleted = thinkingState.progress >= minProgress;
    const isActive = thinkingState.progress >= minProgress - 25 && thinkingState.progress < minProgress;

    if (isCompleted) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10B981', fontSize: '12px', fontWeight: 500 }}>
          <Check size={13} style={{ strokeWidth: 3 }} />
          <span>{sourceName} checked</span>
        </div>
      );
    } else if (isActive) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#F59E0B', fontSize: '12px', fontWeight: 500 }}>
          <Loader2 size={12} className="animate-spin" />
          <span>Searching {sourceName}...</span>
        </div>
      );
    } else {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: colors.subtitleText, fontSize: '12px' }}>
          <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: colors.border, marginLeft: '4px' }} />
          <span>{sourceName} standby</span>
        </div>
      );
    }
  };

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: colors.bg,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Workspace Header */}
      <div
        style={{
          height: '64px',
          borderBottom: `1px solid ${colors.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          backgroundColor: colors.headerBg,
          zIndex: 5,
          boxShadow: isDarkMode ? 'none' : `0 1px 0 ${colors.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isMobile && onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: colors.titleText,
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Menu size={20} />
            </button>
          )}

          {/* User/Sender Avatar circle */}
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: isDarkMode ? '#374151' : 'linear-gradient(135deg, #374151 0%, #1F2937 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
            }}
          >
            {userInitials}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '15px', fontWeight: 600, color: colors.titleText, letterSpacing: '-0.1px' }}>
              {userName}
            </span>
            <span style={{ fontSize: '12px', color: colors.subtitleText, fontWeight: 500 }}>18m ago</span>
          </div>
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px' }}>
          {/* Assignee selection */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '6px 12px',
              borderRadius: '7px',
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.badgeBg,
              cursor: 'pointer',
              transition: 'all 0.12s ease',
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '5px',
                background: 'linear-gradient(135deg, #D97706 0%, #B45309 100%)',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              J
            </span>
            {!isMobile && (
              <>
                <span style={{ fontSize: '13px', fontWeight: 600, color: colors.labelText }}>John Ab.</span>
                <ChevronDown size={12} style={{ color: colors.inactiveIcon }} />
              </>
            )}
          </div>

          {/* Channel tag */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '7px',
              backgroundColor: isDarkMode ? '#1A1520' : '#FEF2F2',
              border: isDarkMode ? '1px solid #3B1E2A' : '1px solid #FECACA',
              fontSize: '13px',
              fontWeight: 600,
              color: '#EF4444',
            }}
          >
            <Mail size={13} />
            {!isMobile && <span>Email</span>}
          </div>

          {/* More actions menu */}
          <button
            onClick={onNewThought}
            style={{
              background: 'none',
              border: `1px solid ${colors.border}`,
              borderRadius: '7px',
              padding: '7px',
              cursor: 'pointer',
              color: colors.inactiveIcon,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              transition: 'all 0.12s ease',
            }}
            title="Start New Thread"
          >
            <Plus size={16} />
          </button>

          <button
            style={{
              background: 'none',
              border: `1px solid ${colors.border}`,
              borderRadius: '7px',
              padding: '7px',
              cursor: 'pointer',
              color: colors.inactiveIcon,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              transition: 'all 0.12s ease',
            }}
          >
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: isMobile ? '16px' : '28px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          backgroundColor: colors.bg,
        }}
        className="custom-scrollbar"
      >
        {messages.length === 0 && !thinkingState.isThinking ? (
          /* --- INITIAL EMPTY STATE (MINIMAL WORKSPACE) --- */
          <div
            style={{
              margin: 'auto',
              maxWidth: '800px',
              width: '100%',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '40px 10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                backgroundColor: colors.badgeBg,
                marginBottom: '24px',
                border: `1px solid ${colors.border}`,
              }}
            >
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#4F46E5' }} />
              <span style={{ fontSize: '10px', color: isDarkMode ? '#818CF8' : '#4338CA', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                Engram AI is online
              </span>
            </div>

            <h1
              style={{
                fontSize: '34px',
                fontWeight: 700,
                color: colors.titleText,
                letterSpacing: '-0.8px',
                marginBottom: '10px',
                lineHeight: '1.2',
              }}
            >
              I am Engram AI
            </h1>
            <p
              style={{
                fontSize: '16px',
                color: colors.subtitleText,
                marginBottom: '40px',
                fontWeight: 400,
                lineHeight: '1.6',
              }}
            >
              How can I help you sync or navigate your company intelligence?
            </p>

            {/* Template Shortcut Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
                gap: '16px',
                width: '100%',
              }}
            >
              {dynamicTemplates.map((tpl, i) => (
                <div
                  key={i}
                  onClick={() => onClickTemplate(tpl.text)}
                  style={{
                    padding: '22px 24px',
                    borderRadius: '14px',
                    backgroundColor: colors.templateBg,
                    border: `1px solid ${colors.templateBorder}`,
                    boxShadow: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: '140px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.borderColor = tpl.color;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.borderColor = colors.templateBorder;
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: isDarkMode ? '#0F172A' : `${tpl.color}14`,
                        border: isDarkMode ? '1px solid #334155' : `1px solid ${tpl.color}30`,
                      }}
                    >
                      <MessageSquare size={15} style={{ color: tpl.color }} />
                    </div>
                    <ArrowUpRight size={16} style={{ color: colors.inactiveIcon }} />
                  </div>

                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: tpl.color, textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '6px' }}>
                      {tpl.title}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: colors.labelText, lineHeight: '1.55' }}>
                      {tpl.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* --- CONVERSATION FEED --- */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              maxWidth: '800px',
              width: '100%',
              margin: '0 auto',
            }}
          >
            {/* Date separator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 0 4px' }}>
              <span style={{
                fontSize: '11px',
                fontWeight: 600,
                color: colors.subtitleText,
                backgroundColor: colors.badgeBg,
                padding: '3px 12px',
                borderRadius: '20px',
                letterSpacing: '0.2px',
              }}>
                Today
              </span>
            </div>

            {messages.map((msg, idx) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    width: '100%',
                    flexDirection: isUser ? 'row-reverse' : 'row',
                  }}
                >
                  {/* Circular Avatar */}
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      background: isUser
                        ? (isDarkMode ? '#374151' : 'linear-gradient(135deg, #374151 0%, #1F2937 100%)')
                        : 'linear-gradient(135deg, #8B5CF6 0%, #4F46E5 100%)',
                      border: isDarkMode ? '1px solid #334155' : '2px solid #FFFFFF',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#FFFFFF' }}>
                      {isUser ? userInitials : 'E'}
                    </span>
                  </div>

                  {/* Name + time */}
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, alignItems: isUser ? 'flex-end' : 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexDirection: isUser ? 'row-reverse' : 'row' }}>
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: colors.titleText,
                          letterSpacing: '-0.1px',
                        }}
                      >
                        {isUser ? userName : 'ENGRAM'}
                      </span>
                      <span style={{ fontSize: '11px', color: colors.subtitleText }}>
                        {idx === 0 ? '22m ago' : 'Just now'}
                      </span>
                    </div>

                    {/* Message Bubble Card */}
                    <div
                      style={{
                        padding: '14px 18px',
                        borderRadius: '12px',
                        backgroundColor: isUser
                          ? colors.userBubbleBg
                          : colors.aiBubbleBg,
                        color: colors.text,
                        fontSize: '14px',
                        fontWeight: 400,
                        lineHeight: '1.65',
                        border: isUser
                          ? `1px solid ${colors.userBubbleBorder}`
                          : `1px solid ${colors.aiBubbleBorder}`,
                        boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
                        whiteSpace: 'pre-wrap',
                        width: 'fit-content',
                        maxWidth: '90%',
                      }}
                    >
                      {msg.text}

                      {/* Connections callout block */}
                      {!isUser && msg.connections && msg.connections.length > 0 && (
                        <div
                          style={{
                            marginTop: '10px',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                            borderLeft: '3px solid #D97706',
                            fontSize: '11px',
                            color: isDarkMode ? '#94A3B8' : '#4B5563',
                          }}
                        >
                          <div style={{ fontWeight: 600, color: '#D97706', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Cpu size={11} />
                            Memory connections formed:
                          </div>
                          {msg.connections.map((conn, idx_conn) => (
                            <div key={idx_conn} style={{ display: 'flex', alignItems: 'center', gap: '4px', margin: '2px 0' }}>
                              <strong style={{ color: colors.titleText }}>&quot;{conn.from}&quot;</strong>
                              <ArrowUpDown size={10} style={{ color: '#D97706' }} />
                              <strong style={{ color: colors.titleText }}>&quot;{conn.to}&quot;</strong>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* --- SIMULATED THINKING BLOCK --- */}
            {thinkingState.isThinking && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #4F46E5 100%)',
                    border: isDarkMode ? '1px solid #334155' : '1px solid #E5E7EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#FFFFFF' }}>E</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: colors.titleText }}>
                      ENGRAM
                    </span>
                    <span style={{ fontSize: '10px', color: '#9CA3AF' }}>Thinking...</span>
                  </div>

                  <div
                    style={{
                      width: '100%',
                      maxWidth: '90%',
                      padding: '14px 18px',
                      borderRadius: '10px',
                      backgroundColor: isDarkMode ? '#1E293B' : '#EFF6FF',
                      border: isDarkMode ? '1px solid #334155' : '1px solid #DBEAFE',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.01)',
                      color: isDarkMode ? '#CBD5E1' : '#4B5563',
                      fontSize: '12px',
                      lineHeight: '1.5',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    {/* Step 1: Scanning */}
                    {thinkingState.step >= 1 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#D97706', fontWeight: 600 }}>
                        <span className="animate-pulse-dot" style={{ display: 'inline-block', width: '4px', height: '4px', backgroundColor: '#D97706', borderRadius: '50%' }} />
                        <span>Searching workspace...</span>
                      </div>
                    )}

                    {/* Step 2: Checklist */}
                    {thinkingState.step >= 2 && (
                      <div
                        style={{
                          paddingLeft: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        {getSearchSourceStatus('Gmail', 25)}
                        {getSearchSourceStatus('Zoom transcript', 50)}
                        {getSearchSourceStatus('Notion notes', 75)}
                        {getSearchSourceStatus('Calendar context', 100)}
                      </div>
                    )}

                    {/* Step 3: Connection */}
                    {thinkingState.step >= 3 && (
                      <div
                        style={{
                          paddingLeft: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                          borderLeft: '2px solid #DBEAFE',
                          marginLeft: '12px',
                        }}
                      >
                        <div style={{ color: '#9CA3AF', fontSize: '9px', textTransform: 'uppercase', fontWeight: 600 }}>Connecting context:</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: colors.titleText, fontWeight: 500 }}>
                          <span>&quot;{thinkingState.query}&quot;</span>
                          <ArrowUpDown size={10} style={{ color: '#D97706' }} />
                          <span>&quot;Gmail Inbox (Latest)&quot;</span>
                        </div>
                      </div>
                    )}

                    {/* Step 4: Finalizing */}
                    {thinkingState.step >= 4 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10B981', paddingLeft: '10px', fontWeight: 600 }}>
                        <Sparkles size={11} />
                        <span>Generating response draft...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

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
  ArrowUpRight,
} from 'lucide-react';
import type { AgentAction, ActionStatus } from '@/lib/agent-actions';
import ActionCard from './ActionCard';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  actions?: AgentAction[];
  actionStatus?: Record<number, ActionStatus>;
  actionResults?: Record<number, string>;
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
  toolTrail?: Array<{ tool: string; summary?: string }>;
  onClickTemplate: (prompt: string) => void;
  onNewThought: () => void;
  isDarkMode: boolean;
  onToggleSidebar?: () => void;
  isMobile?: boolean;
  userName?: string;
  userInitials?: string;
  unreadCount?: number;
  onExecuteAction?: (messageId: string, actionIndex: number, action: AgentAction) => void;
  onEditAction?: (messageId: string, actionIndex: number, action: AgentAction) => void;
}

export default function ChatWindow({
  messages,
  selectedMemoryTitle,
  thinkingState,
  toolTrail = [],
  onClickTemplate,
  onNewThought,
  isDarkMode,
  onToggleSidebar,
  isMobile,
  userName = 'Sarah Mitchell',
  userInitials = 'SM',
  unreadCount = 0,
  onExecuteAction,
  onEditAction,
}: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const colors = isDarkMode ? {
    bg: '#241D18',
    headerBg: '#2B221C',
    border: '#3A2F27',
    badgeBg: '#302720',
    userBubbleBg: '#2B221C',
    userBubbleBorder: '#3A2F27',
    aiBubbleBg: '#33271E',
    aiBubbleBorder: 'rgba(245, 158, 11, 0.28)',
    text: '#EADCCF',
    titleText: '#F4E6D5',
    subtitleText: '#C4B19C',
    templateBg: '#2B221C',
    templateBorder: '#3A2F27',
    labelText: '#EADCCF',
    inactiveIcon: '#C4B19C',
  } : {
    bg: '#FFFDF9',
    headerBg: '#FFF7ED',
    border: '#E8DCCB',
    badgeBg: '#F3ECE3',
    userBubbleBg: '#F3ECE3',
    userBubbleBorder: '#E8DCCB',
    aiBubbleBg: '#FFF7ED',
    aiBubbleBorder: 'rgba(217, 119, 6, 0.2)',
    text: '#2D2B26',
    titleText: '#2D2B26',
    subtitleText: '#6B5B4B',
    templateBg: '#FFFDF9',
    templateBorder: '#E8DCCB',
    labelText: '#5E4D3D',
    inactiveIcon: '#8E765F',
  };

  const dynamicTemplates = [
    {
      title: 'Gmail context scan',
      text: 'What emails from yesterday need my attention?',
      color: '#D97706',
      bg: colors.templateBg,
    },
    {
      title: 'Zoom + Fireflies integration',
      text: "Schedule a 30m Zoom meeting with topic 'Product Review' and record it",
      color: '#F59E0B',
      bg: colors.templateBg,
    },
    {
      title: 'Calendar availability',
      text: 'What is on my calendar today?',
      color: '#D97706',
      bg: colors.templateBg,
    },
  ];

  const firstName = userName.split(' ')[0] || userName;
  const [greetingLine, setGreetingLine] = React.useState(`Welcome, ${firstName}.`);

  React.useEffect(() => {
    const hour = new Date().getHours();
    const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const greeting = unreadCount > 0
      ? `${timeGreeting}, ${firstName}. You have ${unreadCount} unread email${unreadCount === 1 ? '' : 's'}.`
      : `${timeGreeting}, ${firstName}. Your inbox is clear.`;
    setGreetingLine(greeting);
  }, [firstName, unreadCount]);

  const brandOrange = isDarkMode ? '#F59E0B' : '#D97706';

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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isDarkMode ? '#FBBF24' : '#B45309', fontSize: '12px', fontWeight: 500 }}>
          <Check size={13} style={{ strokeWidth: 3 }} />
          <span>{sourceName} checked</span>
        </div>
      );
    } else if (isActive) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isDarkMode ? '#F59E0B' : '#D97706', fontSize: '12px', fontWeight: 500 }}>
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
            <span style={{ fontSize: '15px', fontWeight: 700, color: colors.titleText, letterSpacing: '-0.1px' }}>
              🧠 Memory Companion
            </span>
            <span style={{ fontSize: '11px', color: colors.subtitleText }}>
              Quietly connecting your thoughts.
            </span>
          </div>
          <span
            title="Engram is online"
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: brandOrange,
              boxShadow: `0 0 0 2px ${isDarkMode ? 'rgba(249, 115, 22, 0.2)' : 'rgba(234, 88, 12, 0.15)'}`,
              flexShrink: 0,
            }}
          />
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onNewThought}
            style={{
              background: 'none',
              border: `1px solid ${colors.border}`,
              borderRadius: '999px',
              padding: '7px',
              cursor: 'pointer',
              color: colors.inactiveIcon,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = colors.badgeBg;
              e.currentTarget.style.color = colors.titleText;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = colors.inactiveIcon;
            }}
            title="Start New Thread"
          >
            <Plus size={16} />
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
                margin: '32px auto 0',
                maxWidth: '800px',
                width: '100%',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '20px 10px',
              }}
            >
            <h1
              style={{
                fontSize: '22px',
                fontWeight: 600,
                color: colors.titleText,
                letterSpacing: '-0.3px',
                marginBottom: '8px',
                lineHeight: '1.35',
                maxWidth: '360px',
              }}
            >
              {greetingLine}
            </h1>
            <p
              style={{
                fontSize: '14px',
                color: colors.subtitleText,
                marginBottom: '28px',
                fontWeight: 400,
                lineHeight: '1.5',
                maxWidth: '300px',
              }}
            >
              Ask me to summarize, draft, or schedule — I&apos;ll handle the rest.
            </p>

            {/* Template Shortcut Cards */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '100%',
                maxWidth: '340px',
              }}
            >
              {dynamicTemplates.map((tpl, i) => (
                <div
                  key={i}
                  onClick={() => onClickTemplate(tpl.text)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '16px',
                    backgroundColor: colors.templateBg,
                    border: `1px solid ${colors.templateBorder}`,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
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
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: isDarkMode ? '#0F172A' : `${tpl.color}14`,
                      border: isDarkMode ? '1px solid #334155' : `1px solid ${tpl.color}30`,
                      flexShrink: 0,
                    }}
                  >
                    <MessageSquare size={16} style={{ color: tpl.color }} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                    <div style={{ fontSize: '12px', fontWeight: 500, color: colors.subtitleText, marginBottom: '3px' }}>
                      {tpl.title}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: colors.labelText, lineHeight: '1.4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {tpl.text}
                    </div>
                  </div>
                  <ArrowUpRight size={14} style={{ color: colors.inactiveIcon, flexShrink: 0 }} />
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
                        : (isDarkMode ? '#2D2F34' : 'linear-gradient(135deg, #374151 0%, #1F2937 100%)'),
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
                        borderRadius: '20px',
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
                        boxShadow: isDarkMode ? '0 8px 20px rgba(0,0,0,0.22)' : '0 12px 30px rgba(90,55,20,0.08)',
                        whiteSpace: 'pre-wrap',
                        width: 'fit-content',
                        maxWidth: '90%',
                      }}
                    >
                      {msg.text}

                      {!isUser && msg.actions && msg.actions.length > 0 && (
                        <div>
                          {msg.actions.map((action, actionIdx) => (
                            <ActionCard
                              key={actionIdx}
                              action={action}
                              status={msg.actionStatus?.[actionIdx] ?? 'pending'}
                              resultMessage={msg.actionResults?.[actionIdx]}
                              isDarkMode={isDarkMode}
                              onExecute={() => onExecuteAction?.(msg.id, actionIdx, action)}
                              onEdit={
                                action.type === 'email_draft'
                                  ? () => onEditAction?.(msg.id, actionIdx, action)
                                  : undefined
                              }
                            />
                          ))}
                        </div>
                      )}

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
                    background: isDarkMode ? '#2D2F34' : 'linear-gradient(135deg, #374151 0%, #1F2937 100%)',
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
                    <span style={{ fontSize: '10px', color: colors.subtitleText }}>Remembering...</span>
                  </div>

                  {toolTrail.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                      {toolTrail.map((step, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Check size={14} style={{ color: '#10B981' }} />
                          <span>{step.summary || step.tool}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '90%',
                      padding: '14px 18px',
                      borderRadius: '10px',
                      backgroundColor: isDarkMode ? '#202124' : '#F7F5F0',
                      border: isDarkMode ? '1px solid #2A2B2E' : '1px solid #DDD9D0',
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
                        <span>Connecting moments...</span>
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
                          borderLeft: isDarkMode ? '2px solid #2A2B2E' : '2px solid #DDD9D0',
                          marginLeft: '12px',
                        }}
                      >
                        <div style={{ color: colors.subtitleText, fontSize: '9px', textTransform: 'uppercase', fontWeight: 600 }}>Finding context:</div>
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
                        <span>Writing your answer...</span>
                      </div>
                    )}
                  </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

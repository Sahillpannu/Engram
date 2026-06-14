'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BrainCircuit, Cpu, ArrowUpDown, Sparkles, MessageSquare, Check, Loader2, ArrowUpRight, Plus } from 'lucide-react';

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
    step: 0 | 1 | 2 | 3 | 4; // 0: idle, 1: scanning, 2: progress, 3: connecting, 4: final steps
    progress: number;
    query: string;
  };
  onClickTemplate: (prompt: string) => void;
  onNewThought: () => void;
}

const templates = [
  {
    title: 'Gmail context scan',
    text: 'What did the investor say about our pricing strategy?',
    bg: '#FEF9E6',
    border: '#F5E0A3',
    color: '#854D0E',
    iconColor: '#D97706'
  },
  {
    title: 'Zoom meeting transcripts',
    text: 'Extract action items from my last Zoom call',
    bg: '#F1EDFA',
    border: '#CEBDF0',
    color: '#5B21B6',
    iconColor: '#8B5CF6'
  },
  {
    title: 'Notion workspace roadmaps',
    text: 'Summarize updates in Notion project roadmap',
    bg: '#FAF0ED',
    border: '#F5CFC2',
    color: '#9A3412',
    iconColor: '#F97316'
  },
];
export default function ChatWindow({
  messages,
  selectedMemoryTitle,
  thinkingState,
  onClickTemplate,
  onNewThought,
}: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinkingState.isThinking, thinkingState.step, thinkingState.progress]);

  // Construct source search check status in light mode
  const getSearchSourceStatus = (sourceName: string, minProgress: number) => {
    const isCompleted = thinkingState.progress >= minProgress;
    const isActive = thinkingState.progress >= minProgress - 25 && thinkingState.progress < minProgress;

    if (isCompleted) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontSize: '13px', fontWeight: 500 }}>
          <Check size={14} style={{ strokeWidth: 3 }} />
          <span>{sourceName} checked</span>
        </div>
      );
    } else if (isActive) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#B88E10', fontSize: '13px', fontWeight: 500 }}>
          <Loader2 size={12} className="animate-spin" style={{ animation: 'rotateOrbit 1.5s linear infinite' }} />
          <span>Searching {sourceName}...</span>
        </div>
      );
    } else {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94A3B8', fontSize: '13px' }}>
          <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#94A3B8', marginLeft: '5px' }} />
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
        backgroundColor: 'transparent',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Center Header */}
      <div
        style={{
          height: '64px',
          borderBottom: '3px solid #000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          backgroundColor: 'rgba(250, 249, 246, 0.4)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          zIndex: 5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BrainCircuit size={18} style={{ color: '#B88E10' }} />
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#1E293B' }}>
            {selectedMemoryTitle ? `Memory: ${selectedMemoryTitle}` : 'AI Cortex Workspace'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onNewThought}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#000000',
              backgroundColor: '#FFFFFF',
              border: '2px solid #000000',
              borderRadius: '8px',
              padding: '4px 10px',
              cursor: 'pointer',
              boxShadow: '2px 2px 0px #000000',
              transition: 'all 0.1s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#FEF9E6';
              e.currentTarget.style.transform = 'translate(1px, 1px)';
              e.currentTarget.style.boxShadow = '1px 1px 0px #000000';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '2px 2px 0px #000000';
            }}
          >
            <Plus size={12} style={{ strokeWidth: 3 }} />
            <span>New Thought</span>
          </button>
          <span
            style={{
              fontSize: '11px',
              color: '#475569',
              border: '1px solid #CBD5E1',
              padding: '4px 8px',
              borderRadius: '20px',
              backgroundColor: '#FFFFFF',
              fontWeight: 500,
            }}
          >
            Model: Engram-Brain-v2.5
          </span>
        </div>
      </div>


      {/* Messages Scroll Area */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
        className="custom-scrollbar"
      >
        {messages.length === 0 && !thinkingState.isThinking ? (
          /* --- INITIAL EMPTY STATE (DAXAB THEMED) --- */
          <div
            style={{
              margin: 'auto',
              maxWidth: '850px',
              width: '100%',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '30px 10px',
              animation: 'fadeUp 0.6s ease-out forwards',
            }}
          >
            {/* Green connection light indicator */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '30px',
                backgroundColor: '#FEF9E6',
                border: '1px solid #F5E0A3',
                marginBottom: '20px',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#B88E10' }} />
              <span style={{ fontSize: '11px', color: '#854D0E', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Engram AI is online
              </span>
            </div>

            {/* Serif greeting header */}
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '56px',
                fontWeight: 600,
                color: '#1A252C',
                lineHeight: '1.2',
                marginBottom: '10px',
              }}
            >
              I am ENGRAM-AI
            </h1>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '50px',
                fontWeight: 600,
                color: '#B88E10',
                lineHeight: '1.2',
                marginBottom: '16px',
              }}
            >
              how can we help today?
            </h2>



            {/* Daxab-themed Pastel Shortcut Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '16px',
                width: '100%',
              }}
            >
              {templates.map((tpl, i) => (
                <div
                  key={i}
                  onClick={() => onClickTemplate(tpl.text)}
                  style={{
                    padding: '24px 20px',
                    borderRadius: '16px',
                    backgroundColor: tpl.bg,
                    border: '2px solid #000000',
                    boxShadow: '4px 4px 0px #000000',
                    cursor: 'pointer',
                    transition: 'all 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    textAlign: 'left',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '180px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translate(2px, 2px)';
                    e.currentTarget.style.boxShadow = '2px 2px 0px #000000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = '4px 4px 0px #000000';
                  }}
                >
                  {/* Top: title and icon */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: '#FFFFFF',
                        border: `1px solid ${tpl.border}`,
                      }}
                    >
                      <MessageSquare size={14} style={{ color: tpl.iconColor }} />
                    </div>
                    <ArrowUpRight size={16} style={{ color: tpl.color }} />
                  </div>

                  {/* Bottom: content */}
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: tpl.color, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                      {tpl.title}
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#334155', lineHeight: '1.4' }}>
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
              gap: '20px',
              maxWidth: '800px',
              width: '100%',
              margin: '0 auto',
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start',
                    width: '100%',
                  }}
                >
                  {/* Name badge */}
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: 800,
                      color: isUser ? '#854D0E' : '#475569',
                      marginBottom: '6px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {isUser ? 'You' : 'Engram'}
                  </span>

                  {/* Message Bubble */}
                  <div
                    style={{
                      maxWidth: '85%',
                      padding: '16px 20px',
                      borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                      backgroundColor: isUser ? '#FEF9E6' : '#FFFFFF',
                      color: '#000000',
                      fontSize: '16px',
                      fontWeight: 600,
                      lineHeight: '1.6',
                      boxShadow: '3px 3px 0px #000000',
                      border: '2px solid #000000',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {msg.text}

                    {/* Meta Connections Display */}
                    {!isUser && msg.connections && msg.connections.length > 0 && (
                      <div
                        style={{
                          marginTop: '16px',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          backgroundColor: '#FAF9F6',
                          border: '2px solid #000000',
                          borderLeft: '4px solid #B88E10',
                          fontSize: '13px',
                          color: '#475569',
                        }}
                      >
                        <div style={{ fontWeight: 600, color: '#854D0E', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Cpu size={14} />
                          Memory Connections Formed:
                        </div>
                        {msg.connections.map((conn, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0' }}>
                            <strong style={{ color: '#1E293B' }}>&quot;{conn.from}&quot;</strong>
                            <ArrowUpDown size={11} style={{ color: '#B88E10' }} />
                            <strong style={{ color: '#1E293B' }}>&quot;{conn.to}&quot;</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* --- SIMULATED THINKING BLOCK --- */}
            {thinkingState.isThinking && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  width: '100%',
                  marginTop: '10px',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#B88E10',
                    marginBottom: '6px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Engram is thinking...
                </span>

                <div
                  style={{
                    width: '100%',
                    maxWidth: '85%',
                    padding: '20px',
                    borderRadius: '16px 16px 16px 2px',
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #000000',
                    boxShadow: '3px 3px 0px #000000',
                    color: '#334155',
                    fontFamily: 'JetBrains Mono, Courier New, monospace',
                    fontSize: '13px',
                    lineHeight: '1.6',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {/* Step 1: Scanning */}
                  {thinkingState.step >= 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#854D0E' }}>
                      <span className="animate-pulse-dot" style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#B88E10', borderRadius: '50%' }} />
                      <span>Searching your brain...</span>
                    </div>
                  )}

                  {/* Step 2: Integration Checklist */}
                  {thinkingState.step >= 2 && (
                    <div
                      style={{
                        paddingLeft: '14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        marginTop: '4px',
                      }}
                    >
                      {getSearchSourceStatus('Gmail', 25)}
                      {getSearchSourceStatus('Zoom transcript', 50)}
                      {getSearchSourceStatus('Notion notes', 75)}
                      {getSearchSourceStatus('Calendar context', 100)}
                    </div>
                  )}

                  {/* Step 3: Connections */}
                  {thinkingState.step >= 3 && (
                    <div
                      style={{
                        paddingLeft: '14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        borderLeft: '3px solid #B88E10',
                        marginLeft: '16px',
                        marginTop: '4px',
                      }}
                    >
                      <div style={{ color: '#64748B', fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>Connecting context:</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1E293B', fontWeight: 500 }}>
                        <span>&quot;{thinkingState.query}&quot;</span>
                        <ArrowUpDown size={12} style={{ color: '#B88E10' }} />
                        <span>&quot;Rahul Zoom Call (May 10th)&quot;</span>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Finalizing */}
                  {thinkingState.step >= 4 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', paddingLeft: '14px', fontWeight: 500 }}>
                      <Sparkles size={14} />
                      <span>Generating unified insight response...</span>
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

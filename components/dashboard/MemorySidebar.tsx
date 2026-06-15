'use client';

import React, { useState } from 'react';
import { Mail, Calendar, Video, BookOpen, HardDrive, MessageSquare, Plus, Settings, Search, Cpu, BrainCircuit, Activity, Sun, Moon } from 'lucide-react';
import MemoryCard, { Memory } from './MemoryCard';

export interface Connector {
  id: string;
  name: string;
  icon: 'gmail' | 'calendar' | 'zoom' | 'notion' | 'drive' | 'slack';
  status: 'connected' | 'connecting' | 'disconnected';
  progress: number;
  details: string;
  syncTime: string;
  capabilities: string[];
}

interface MemorySidebarProps {
  connectors: Connector[];
  memories: Memory[];
  selectedMemoryId: string | null;
  onSelectMemory: (memory: Memory) => void;
  onNewThought: () => void;
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

const iconMap = {
  gmail: Mail,
  calendar: Calendar,
  zoom: Video,
  notion: BookOpen,
  drive: HardDrive,
  slack: MessageSquare,
};

const iconColorMap = {
  gmail: '#ea4335',
  calendar: '#4285f4',
  zoom: '#2d8cff',
  notion: '#475569',
  drive: '#34a853',
  slack: '#4a154b',
};
export default function MemorySidebar({
  connectors,
  memories,
  selectedMemoryId,
  onSelectMemory,
  onNewThought,
  onConnect,
  onDisconnect,
  isDarkMode,
  onToggleTheme,
}: MemorySidebarProps) {

  const [isSettingsHovered, setIsSettingsHovered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // Compute Brain Health / Completeness
  const connectedCount = connectors.filter(c => c.status === 'connected').length;
  const brainHealthPercentage = Math.round((connectedCount / connectors.length) * 100);

  // Filter memories
  const filteredMemories = memories.filter(memory =>
    memory.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Syncing logs helper for the connecting card
  const getConnectingLog = (progress: number) => {
    if (progress < 30) return 'Syncing files...';
    if (progress < 60) return 'Importing metadata...';
    if (progress < 90) return 'Mapping semantics...';
    return 'Consolidating graph...';
  };

  const getProgressBar = (progress: number) => {
    const totalBlocks = 10;
    const filledBlocks = Math.round((progress / 100) * totalBlocks);
    const emptyBlocks = totalBlocks - filledBlocks;
    return `██████████`.substring(0, filledBlocks) + `░░░░░░░░░░`.substring(0, emptyBlocks);
  };
  return (
    <aside
      style={{
        width: '350px',
        height: '100vh',
        backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
        boxShadow: '4px 0 0px #000000',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '3px solid #000000',
        zIndex: 10,
        position: 'fixed',
        left: 0,
        top: 0,
        overflow: 'hidden',
        fontFamily: 'Inter, sans-serif',
      }}
    >      {/* 1. BRAND LOGO & SYSTEM STATE */}
      <div
        style={{
          padding: '24px 20px 18px',
          borderBottom: '3px solid #000000',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: isDarkMode ? 'rgba(245, 192, 56, 0.1)' : 'rgba(184, 142, 16, 0.1)',
            }}
          >
            <BrainCircuit size={18} style={{ color: isDarkMode ? '#F5C038' : '#B88E10' }} />
          </div>
          <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '0.5px', color: isDarkMode ? '#F8FAFC' : '#1E293B' }}>
            CONNECTORS
          </span>
        </div>
      </div>

      {/* SCROLLABLE SIDEBAR SECTIONS */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
        className="custom-scrollbar"
      >

        {/* 2. NEURAL CONNECTORS */}
        <div>
          <div
            style={{
              fontSize: '12px',
              fontWeight: 800,
              color: isDarkMode ? '#94A3B8' : '#475569',
              letterSpacing: '1px',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Activity size={12} style={{ color: isDarkMode ? '#F5C038' : '#B88E10' }} />
            🔗 NEURAL CONNECTORS
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {connectors.map((conn) => {
              const Icon = iconMap[conn.icon] || Mail;
              const iconColor = iconColorMap[conn.icon] || '#475569';

              return (
                <div
                  key={conn.id}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: conn.status === 'connected' ? (isDarkMode ? '#1E293B' : '#FEF9E6') : (isDarkMode ? '#0F172A' : '#FFFFFF'),
                    border: '3px solid #000000',
                    boxShadow: conn.status === 'connected' ? '2px 2px 0px #000000' : '4px 4px 0px #000000',
                    transition: 'all 0.2s ease',
                    transform: conn.status === 'connected' ? 'translate(2px, 2px)' : 'none',
                  }}
                >
                  {/* Card Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC',
                          border: isDarkMode ? '1px solid #334155' : '1px solid #E2E8F0',
                        }}
                      >
                        <Icon size={14} style={{ color: iconColor }} />
                      </div>
                      <span style={{ fontSize: '16px', fontWeight: 700, color: isDarkMode ? '#F8FAFC' : '#1E293B' }}>{conn.name}</span>
                    </div>

                    {/* Status Dot */}
                    {conn.status === 'connected' && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: isDarkMode ? '#F5C038' : '#B88E10', fontWeight: 700 }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: isDarkMode ? '#F5C038' : '#B88E10' }} />
                        Active
                      </span>
                    )}
                  </div>

                  {/* Content based on State */}
                  {conn.status === 'connected' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#CBD5E1' : '#475569', marginTop: '6px' }}>
                      <div>{conn.details}</div>
                      <div style={{ fontSize: '11px', color: '#94A3B8', display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontWeight: 500 }}>
                        <span>Last sync: {conn.syncTime}</span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <span style={{ color: isDarkMode ? '#F5C038' : '#B88E10', cursor: 'pointer', fontWeight: 600 }} onClick={() => onConnect(conn.id)}>Re-sync</span>
                          <span style={{ color: '#EF4444', cursor: 'pointer', fontWeight: 600 }} onClick={() => onDisconnect(conn.id)}>Disconnect</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {conn.status === 'disconnected' && (
                    <div style={{ marginTop: '8px' }}>
                      <button
                        onClick={() => onConnect(conn.id)}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
                          border: '2px solid #000000',
                          color: isDarkMode ? '#F8FAFC' : '#000000',
                          fontSize: '14px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          boxShadow: '2px 2px 0px #000000',
                          transition: 'all 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = isDarkMode ? '#1E293B' : '#FEF9E6';
                          e.currentTarget.style.transform = 'translate(1px, 1px)';
                          e.currentTarget.style.boxShadow = '1px 1px 0px #000000';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = isDarkMode ? '#0F172A' : '#FFFFFF';
                          e.currentTarget.style.transform = 'none';
                          e.currentTarget.style.boxShadow = '2px 2px 0px #000000';
                        }}
                      >
                        + Connect
                      </button>
                    </div>
                  )}

                  {conn.status === 'connecting' && (
                    <div
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
                        border: isDarkMode ? '1px solid #334155' : '1px solid #E2E8F0',
                        fontSize: '11px',
                        fontFamily: 'JetBrains Mono, monospace',
                        color: isDarkMode ? '#F5C038' : '#B88E10',
                        marginTop: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span>Syncing...</span>
                        <span>{conn.progress}%</span>
                      </div>
                      <div style={{ letterSpacing: '-1px', color: isDarkMode ? '#F5C038' : '#B88E10', fontSize: '9px', marginBottom: '4px' }}>
                        {getProgressBar(conn.progress)}
                      </div>
                      <div style={{ fontSize: '9px', color: isDarkMode ? '#94A3B8' : '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {getConnectingLog(conn.progress)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. CORSAIR CONNECTION ENGINE */}
        <div
          style={{
            padding: '14px',
            borderRadius: '12px',
            backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
            border: '3px solid #000000',
            boxShadow: '4px 4px 0px #000000',
          }}
        >
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: isDarkMode ? '#F5C038' : '#B88E10',
              letterSpacing: '1px',
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Cpu size={12} style={{ color: isDarkMode ? '#F5C038' : '#B88E10' }} />
            CORSAIR ENGINE
          </div>
          <div
            style={{
              fontSize: '12px',
              color: isDarkMode ? '#CBD5E1' : '#475569',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ color: isDarkMode ? '#F8FAFC' : '#1E293B', fontSize: '11px', fontWeight: 600 }}>Active pipelines:</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Gmail → Memory</span>
              <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 500 }}>● Active</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Notion → Graph</span>
              <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 500 }}>● Active</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Calendar → Context</span>
              <span style={{ fontSize: '10px', color: connectedCount >= 2 ? '#16a34a' : (isDarkMode ? '#64748B' : '#94A3B8'), fontWeight: 500 }}>
                {connectedCount >= 2 ? '● Active' : '○ Standby'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Zoom → Intelligence</span>
              <span style={{ fontSize: '10px', color: connectedCount >= 3 ? '#16a34a' : (isDarkMode ? '#64748B' : '#94A3B8'), fontWeight: 500 }}>
                {connectedCount >= 3 ? '● Active' : '○ Standby'}
              </span>
            </div>
            <hr style={{ border: 'none', borderBottom: isDarkMode ? '1px solid #334155' : '1px solid #E2E8F0', margin: '4px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 600, color: isDarkMode ? '#F8FAFC' : '#1E293B' }}>
              <span>Workflow Engine:</span>
              <span style={{ color: isDarkMode ? '#F5C038' : '#B88E10' }}>{connectedCount} active</span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SETTINGS FIXED BAR */}
      <div
        style={{
          padding: '14px 20px 24px',
          borderTop: isDarkMode ? '1px solid #334155' : '1px solid #E2E8F0',
          display: 'flex',
          gap: '10px',
          backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
        }}
      >
        <button
          onMouseEnter={() => setIsSettingsHovered(true)}
          onMouseLeave={() => setIsSettingsHovered(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            flex: 1,
            padding: '8px 10px',
            borderRadius: '8px',
            backgroundColor: isSettingsHovered ? (isDarkMode ? '#1E293B' : '#FEF9E6') : 'transparent',
            border: isSettingsHovered ? '2px solid #000000' : '2px solid transparent',
            color: isDarkMode ? '#F8FAFC' : '#000000',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          <Settings
            size={14}
            style={{
              transform: isSettingsHovered ? 'rotate(45deg)' : 'none',
              transition: 'transform 0.4s ease',
              color: isDarkMode ? '#F8FAFC' : '#000000',
            }}
          />
          Settings
        </button>

        <button
          onClick={onToggleTheme}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            flex: 1,
            padding: '8px 10px',
            borderRadius: '8px',
            backgroundColor: isDarkMode ? '#1E293B' : '#FAF9F6',
            border: '2px solid #000000',
            color: isDarkMode ? '#F8FAFC' : '#000000',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '2px 2px 0px #000000',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isDarkMode ? '#334155' : '#FEF9E6';
            e.currentTarget.style.transform = 'translate(1px, 1px)';
            e.currentTarget.style.boxShadow = '1px 1px 0px #000000';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isDarkMode ? '#1E293B' : '#FAF9F6';
            e.currentTarget.style.transform = 'none';
            e.currentTarget.style.boxShadow = '2px 2px 0px #000000';
          }}
        >
          {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
          <span>{isDarkMode ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </aside>
  );
}

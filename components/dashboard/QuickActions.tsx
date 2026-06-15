'use client';

import React, { useState } from 'react';
import { Mic, Upload, Link2, Sparkles } from 'lucide-react';

interface QuickActionProps {
  label: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  color: string;
  glow: string;
  onClick: () => void;
  isDarkMode: boolean;
}

function ActionButton({ label, icon: IconComponent, color, glow, onClick, isDarkMode }: QuickActionProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        padding: '12px 14px',
        borderRadius: '12px',
        backgroundColor: isHovered 
          ? (isDarkMode ? '#2A2E24' : '#FEF9E6') 
          : (isDarkMode ? '#1E293B' : '#FFFFFF'),
        border: '2px solid #000000',
        boxShadow: isHovered ? '2px 2px 0px #000000' : '3px 3px 0px #000000',
        color: isDarkMode ? '#F8FAFC' : '#000000',
        fontSize: '15px',
        fontWeight: 700,
        cursor: 'pointer',
        transition: 'all 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)',
        transform: isHovered ? 'translate(1px, 1px)' : 'none',
        textAlign: 'left',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          backgroundColor: isHovered ? `${color}15` : (isDarkMode ? '#0F172A' : '#F8FAFC'),
          border: '2px solid #000000',
          color: color,
          transition: 'all 0.2s ease',
        }}
      >
        <IconComponent size={15} style={{ strokeWidth: 2.5 }} />
      </div>
      <span style={{ flex: 1, fontWeight: 700 }}>{label}</span>
    </button>
  );
}

export default function QuickActions({ isDarkMode }: { isDarkMode: boolean }) {
  const actions = [
    {
      label: 'Capture voice',
      icon: Mic,
      color: isDarkMode ? '#F5C038' : '#B88E10', // Warm Gold
      glow: isDarkMode ? 'rgba(245, 192, 56, 0.06)' : 'rgba(184, 142, 16, 0.06)',
      onClick: () => alert('🎙 Recording voice thought... Listening for audio second brain nodes.'),
    },
    {
      label: 'Upload document',
      icon: Upload,
      color: isDarkMode ? '#A78BFA' : '#8B5CF6', // Purple
      glow: isDarkMode ? 'rgba(167, 139, 250, 0.06)' : 'rgba(139, 92, 246, 0.06)',
      onClick: () => alert('📄 Opening file upload... Supported formats: PDF, Markdown, JSON.'),
    },
    {
      label: 'Import article',
      icon: Link2,
      color: isDarkMode ? '#34D399' : '#16a34a', // Green
      glow: isDarkMode ? 'rgba(52, 211, 153, 0.06)' : 'rgba(22, 163, 74, 0.06)',
      onClick: () => {
        const url = prompt('Enter website URL to scrape into Engram memory network:');
        if (url) alert(`🔗 Importing memory from ${url}...`);
      },
    },
    {
      label: 'Generate insight',
      icon: Sparkles,
      color: isDarkMode ? '#F5C038' : '#B88E10', // Warm Gold
      glow: isDarkMode ? 'rgba(245, 192, 56, 0.06)' : 'rgba(184, 142, 16, 0.06)',
      onClick: () => alert('✨ Compiling recent notes... Synthesizing cross-concept intelligence report.'),
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <span
        style={{
          fontSize: '11px',
          fontWeight: 700,
          color: isDarkMode ? '#94A3B8' : '#64748B',
          letterSpacing: '1px',
        }}
      >
        ⚡ QUICK ACTIONS
      </span>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {actions.map((act, idx) => (
          <ActionButton key={idx} {...act} isDarkMode={isDarkMode} />
        ))}
      </div>
    </div>
  );
}

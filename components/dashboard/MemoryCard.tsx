'use client';

import React, { useState } from 'react';
import { Lightbulb, Mic, FileText, MessageSquare, Image, Dna, Folder } from 'lucide-react';

export type MemoryType = 'idea' | 'audio' | 'document' | 'chat' | 'image' | 'concept' | 'folder';

export interface Memory {
  id: string;
  title: string;
  type: MemoryType;
  time: string;
  category: 'today' | 'yesterday' | 'week';
  content?: string;
  aiResponse?: string;
}

interface MemoryCardProps {
  memory: Memory;
  isActive: boolean;
  onClick: () => void;
}

const iconMap: Record<MemoryType, React.ComponentType<{ size?: number; style?: React.CSSProperties }>> = {
  idea: Lightbulb,
  audio: Mic,
  document: FileText,
  chat: MessageSquare,
  image: Image,
  concept: Dna,
  folder: Folder,
};

const colorMap: Record<MemoryType, { bg: string; icon: string }> = {
  idea: { bg: 'rgba(212, 175, 55, 0.12)', icon: '#B88E10' },     // Warm Gold
  audio: { bg: 'rgba(184, 142, 16, 0.1)', icon: '#B88E10' },    // Yellow/Gold
  document: { bg: 'rgba(147, 51, 234, 0.1)', icon: '#9333ea' }, // Purple
  chat: { bg: 'rgba(22, 163, 74, 0.1)', icon: '#16a34a' },     // Green
  image: { bg: 'rgba(219, 39, 119, 0.1)', icon: '#db2777' },    // Pink
  concept: { bg: 'rgba(234, 88, 12, 0.1)', icon: '#ea580c' },  // Orange
  folder: { bg: 'rgba(71, 85, 105, 0.1)', icon: '#475569' },    // Slate
};

export default function MemoryCard({ memory, isActive, onClick }: MemoryCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const IconComponent = iconMap[memory.type] || FileText;
  const colors = colorMap[memory.type] || colorMap.document;

  // Shadow configurations for brutalist mode
  const baseShadow = '3px 3px 0px #000000';
  const hoverShadow = '2px 2px 0px #000000';
  const activeShadow = '1px 1px 0px #000000';

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 12px',
        borderRadius: '10px',
        backgroundColor: isActive ? '#FEF9E6' : (isHovered ? '#F1F5F9' : '#FFFFFF'),
        cursor: 'pointer',
        transition: 'all 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)',
        transform: isActive ? 'translate(2px, 2px)' : (isHovered ? 'translate(1px, 1px)' : 'none'),
        boxShadow: isActive ? activeShadow : (isHovered ? hoverShadow : baseShadow),
        border: '2px solid #000000',
        userSelect: 'none',
        marginBottom: '10px',
      }}
    >
      {/* Icon Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          backgroundColor: isActive ? 'rgba(184, 142, 16, 0.15)' : colors.bg,
          flexShrink: 0,
          transition: 'all 0.2s ease',
        }}
      >
        <IconComponent size={15} style={{ color: isActive ? '#B88E10' : colors.icon }} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '15px',
            fontWeight: 600,
            color: isActive ? '#854D0E' : '#334155',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            transition: 'color 0.2s ease',
          }}
        >
          {memory.title}
        </div>
        <div
          style={{
            fontSize: '11px',
            fontWeight: 500,
            color: isActive ? '#D97706' : '#64748B',
            marginTop: '1px',
          }}
        >
          {memory.time}
        </div>
      </div>

      {/* Action Indicator */}
      {(isActive || isHovered) && (
        <div
          style={{
            width: '5px',
            height: '5px',
            borderRadius: '50%',
            backgroundColor: isActive ? '#B88E10' : '#94A3B8',
            flexShrink: 0,
          }}
        />
      )}
    </div>
  );
}

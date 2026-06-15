'use client';

import React from 'react';
import BrainActivity, { ActivityItem } from './BrainActivity';
import QuickActions from './QuickActions';
import { Connector } from './MemorySidebar';
import { Memory } from './MemoryCard';

interface IntelligencePanelProps {
  activities: ActivityItem[];
  memories: Memory[];
  connectors: Connector[];
  isDarkMode: boolean;
}

function getDynamicInsight(connectors: Connector[], memories: Memory[], isDarkMode: boolean): React.ReactNode {
  const connectedList = connectors.filter(c => c.status === 'connected');
  
  if (connectedList.length === 0 && memories.length === 0) {
    return (
      <span>
        No active sources synced. Connect integrations (e.g. <strong>Zoom</strong> or <strong>Notion</strong>) in the sidebar to feed your neural brain network.
      </span>
    );
  }

  const isZoom = connectedList.some(c => c.id === 'conn-zoom');
  const isDrive = connectedList.some(c => c.id === 'conn-drive');
  const isNotion = connectedList.some(c => c.id === 'conn-notion');

  if (isZoom && isNotion) {
    return (
      <span>
        Synergy detected: Combined meeting transcripts with <strong>Rahul</strong> and your <strong>Funding Strategy</strong> Notion workspace notes. Move to a usage-based pricing model is recommended.
      </span>
    );
  }

  if (isZoom) {
    return (
      <span>
        Zoom transcripts analyzed. Discovered <strong>7 action items</strong> from your recent meeting. Consider connecting Notion to document them.
      </span>
    );
  }

  if (isDrive) {
    return (
      <span>
        Google Drive index complete (<strong>1,102 files</strong>). Ready to answer queries regarding uploaded pitch slides and roadmaps.
      </span>
    );
  }

  if (isNotion) {
    return (
      <span>
        Notion workspaces mapped. Discovered roadmap milestones. Connect Zoom to cross-reference milestones with meeting discussions.
      </span>
    );
  }

  if (memories.length > 0) {
    const last = memories[0];
    return (
      <span>
        Mapped new memory node: <strong style={{ color: isDarkMode ? '#F5C038' : '#B88E10' }}>&quot;{last.title}&quot;</strong>. Context linked to core intelligence layer.
      </span>
    );
  }

  return (
    <span>
      Brain syncing active. Connect other workspace integrations to expand the search index scope.
    </span>
  );
}

export default function IntelligencePanel({ activities, memories, connectors, isDarkMode }: IntelligencePanelProps) {
  return (
    <aside
      style={{
        width: '320px',
        height: '100vh',
        backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
        boxShadow: '-4px 0 0px #000000',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '3px solid #000000',
        zIndex: 10,
        position: 'fixed',
        right: 0,
        top: 0,
        overflow: 'hidden',
        fontFamily: 'Inter, sans-serif',
      }}
    >

      {/* 1. Scrollable Updates List (takes all remaining height) */}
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
        {/* Live Brain Activity */}
        <BrainActivity activities={activities} isDarkMode={isDarkMode} />
      </div>

      {/* 2. Fixed Bottom Quick Actions */}
      <div
        style={{
          padding: '16px 20px 24px',
          borderTop: '3px solid #000000',
          backgroundColor: isDarkMode ? '#0F172A' : '#FFFFFF',
        }}
      >
        {/* Quick Actions */}
        <QuickActions isDarkMode={isDarkMode} />
      </div>
    </aside>
  );
}

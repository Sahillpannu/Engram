'use client';

import React from 'react';
import {
  Users,
  Activity,
  BrainCircuit,
  Sparkles,
  Cpu,
  Settings,
} from 'lucide-react';
import SidebarSection from './SidebarSection';
import { workspaceActiveStyle, workspaceActiveTextColor } from './sidebarStyles';

export const SIDEBAR_PANEL_WIDTH = 168;
export const SIDEBAR_PANEL_WIDTH_MOBILE = 52;

type ActiveNav = 'inbox' | 'calendar' | 'zoom' | 'daily-brief' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null;

interface SidebarProps {
  isMobile: boolean;
  isDarkMode: boolean;
  activeNav: ActiveNav;
  setActiveNav: (nav: ActiveNav) => void;
  colors: {
    col1Bg: string;
    border: string;
    switcherBg: string;
    switcherBorder: string;
    headingText: string;
    inactiveIcon: string;
    activeBg: string;
    activeIcon: string;
    activeText: string;
    inactiveText: string;
    labelText: string;
  };
}

export default function Sidebar({
  isMobile,
  isDarkMode,
  activeNav,
  setActiveNav,
  colors,
}: SidebarProps) {
  const manageItems = [
    { id: 'teams', label: 'Teams', icon: Users },
    { id: 'integrations', label: 'Integrations', icon: Activity },
    { id: 'knowledge', label: 'Knowledge', icon: BrainCircuit },
    { id: 'ai', label: 'AI Center', icon: Sparkles },
    { id: 'automations', label: 'Automations', icon: Cpu },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <SidebarSection title="Manage" isMobile={isMobile} isDarkMode={isDarkMode}>
          {manageItems.map(item => {
            const IconComp = item.icon;
            const isActive = activeNav === item.id;
            const activeStyles = workspaceActiveStyle(isDarkMode, isActive);
            const textColor = workspaceActiveTextColor(isDarkMode, isActive);
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(isActive ? null : item.id)}
                style={{
                  height: '38px',
                  padding: isMobile ? '0' : '0 12px',
                  borderRadius: '8px',
                  backgroundColor: activeStyles.backgroundColor,
                  border: activeStyles.border,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isMobile ? 'center' : 'flex-start',
                  gap: isMobile ? '0' : '9px',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  transition: 'background 0.15s ease, border-color 0.15s ease',
                }}
              >
                <IconComp
                  size={16}
                  style={{ color: isActive ? colors.activeIcon : colors.inactiveIcon }}
                />
                {!isMobile && (
                  <span style={{
                    fontSize: '14px',
                    fontWeight: isActive ? 600 : 500,
                    color: textColor,
                  }}>
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </SidebarSection>
      </div>
    </div>
  );
}

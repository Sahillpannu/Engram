'use client';

import React from 'react';
import {
  Users,
  Activity,
  BrainCircuit,
  Sparkles,
  Cpu,
  Settings,
  Mail,
  Calendar,
  Video,
  Sunrise,
  LogOut,
} from 'lucide-react';
import SidebarSection from './SidebarSection';
import { workspaceActiveStyle, workspaceActiveTextColor } from './sidebarStyles';
import type { ActiveNav } from './types';

interface SidebarProps {
  isMobile: boolean;
  isDarkMode: boolean;
  activeNav: ActiveNav;
  setActiveNav: (nav: ActiveNav) => void;
  activeChannel?: string | null;
  setActiveChannel?: (channel: string | null) => void;
  onToggleTheme: () => void;
  onLogout?: () => void;
  userName?: string;
  userInitials?: string;
  userEmail?: string;
}

export default function Sidebar({
  isMobile,
  isDarkMode,
  activeNav,
  setActiveNav,
  activeChannel,
  setActiveChannel,
  onToggleTheme,
  onLogout,
  userName = 'Sarah Mitchell',
  userInitials = 'SM',
  userEmail = 'sarah@engram.ai',
}: SidebarProps) {
  const colors = isDarkMode
    ? {
        bg: '#241D18',
        border: '#3A2F27',
        inactiveIcon: '#B7A795',
        activeIcon: '#F59E0B',
        activeText: '#FCD9A1',
        inactiveText: '#C4B19C',
        headingText: '#F4E6D5',
        labelText: '#D4C0A9',
        hoverBg: 'rgba(245, 158, 11, 0.06)',
      }
    : {
        bg: '#F3ECE3',
        border: '#E8DCCB',
        inactiveIcon: '#8A7560',
        activeIcon: '#B45309',
        activeText: '#B45309',
        inactiveText: '#6B5B4B',
        headingText: '#2D2B26',
        labelText: '#594D41',
        hoverBg: 'rgba(217, 119, 6, 0.08)',
      };

  const navItems = [
    { id: 'daily-brief', label: 'Daily Brief', icon: Sunrise },
    { id: 'inbox', label: 'Email', icon: Mail },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'zoom', label: 'Zoom', icon: Video },
  ] as const;

  const manageItems = [
    { id: 'teams', label: 'Teams', icon: Users },
    { id: 'integrations', label: 'Integrations', icon: Activity },
    { id: 'knowledge', label: 'Knowledge', icon: BrainCircuit },
    { id: 'ai', label: 'AI Center', icon: Sparkles },
    { id: 'automations', label: 'Automations', icon: Cpu },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  const handleNavClick = (id: ActiveNav) => {
    if (id === 'inbox') {
      setActiveNav('inbox');
      setActiveChannel?.('email');
    } else {
      setActiveNav(id);
      setActiveChannel?.(null);
    }
  };

  const renderItemButton = (item: { id: ActiveNav; label: string; icon: any }) => {
    const IconComp = item.icon;
    const isActive =
      item.id === 'inbox'
        ? activeNav === 'inbox' && activeChannel === 'email'
        : activeNav === item.id;

    const activeStyles = workspaceActiveStyle(isDarkMode, isActive);
    const textColor = workspaceActiveTextColor(isDarkMode, isActive);

    return (
      <button
        key={item.id}
        onClick={() => handleNavClick(item.id)}
        style={{
          height: '38px',
          padding: isMobile ? '0' : '0 12px',
          borderRadius: '999px',
          backgroundColor: activeStyles.backgroundColor,
          border: activeStyles.border,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isMobile ? 'center' : 'flex-start',
          gap: isMobile ? '0' : '9px',
          cursor: 'pointer',
          width: '100%',
          textAlign: 'left',
          transition: 'background 0.3s ease, border-color 0.3s ease',
          position: 'relative',
        }}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.backgroundColor = colors.hoverBg;
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        <IconComp
          size={16}
          style={{ color: isActive ? colors.activeIcon : colors.inactiveIcon }}
        />
        {!isMobile && (
          <span
            style={{
              fontSize: '13px',
              fontWeight: isActive ? 600 : 500,
              color: textColor,
            }}
          >
            {item.label}
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        minHeight: 0,
        backgroundColor: colors.bg,
        boxSizing: 'border-box',
        backgroundImage: isDarkMode
          ? 'linear-gradient(180deg, rgba(245,158,11,0.08), transparent 45%)'
          : 'linear-gradient(180deg, rgba(255,255,255,0.5), transparent 45%)',
      }}
    >
      {/* Brand logo header */}
      <div
        style={{
          height: '64px',
          padding: isMobile ? '0' : '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isMobile ? 'center' : 'flex-start',
          gap: '10px',
          borderBottom: `1px solid ${colors.border}`,
          boxSizing: 'border-box',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '10px',
            backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.18)' : 'rgba(217, 119, 6, 0.14)',
            color: colors.activeIcon,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px',
            fontWeight: 800,
            userSelect: 'none',
            flexShrink: 0,
          }}
        >
          E
        </div>
        {!isMobile && (
          <span
            style={{
              fontSize: '15px',
              fontWeight: 700,
              color: colors.headingText,
              letterSpacing: '-0.2px',
            }}
          >
            Engram Journal
          </span>
        )}
      </div>

      {/* Main navigation links area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          padding: '16px 8px',
          minHeight: 0,
        }}
        className="custom-scrollbar"
      >
        <SidebarSection title="Workspace" isMobile={isMobile} isDarkMode={isDarkMode}>
          {navItems.map(renderItemButton)}
        </SidebarSection>

        <SidebarSection title="Manage" isMobile={isMobile} isDarkMode={isDarkMode}>
          {manageItems.map(renderItemButton)}
        </SidebarSection>
      </div>

      {/* Bottom user profile & utility panel */}
      <div
        style={{
          padding: '12px 8px',
          borderTop: `1px solid ${colors.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          flexShrink: 0,
        }}
      >
        {/* User Card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: isMobile ? '0' : '0 8px',
            justifyContent: isMobile ? 'center' : 'flex-start',
          }}
        >
          <div
            title={userName}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: isDarkMode ? 'linear-gradient(135deg, #5A4639 0%, #3A2F27 100%)' : 'linear-gradient(135deg, #A16207 0%, #B45309 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '11px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: isDarkMode ? '0 0 0 2px rgba(255,255,255,0.06)' : '0 0 0 2px rgba(0,0,0,0.06)',
            }}
          >
            {userInitials.slice(0, 2).toUpperCase()}
          </div>
          {!isMobile && (
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: colors.headingText,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {userName}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  color: colors.inactiveText,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {userEmail}
              </span>
            </div>
          )}
        </div>

        {/* Buttons Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isMobile ? 'center' : 'space-between',
            padding: isMobile ? '0' : '0 4px',
            gap: '8px',
          }}
        >
          {/* Theme switch button */}
          <button
            onClick={onToggleTheme}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              background: 'none',
              border: `1px solid ${colors.border}`,
              borderRadius: '999px',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'background 0.3s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.hoverBg)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {isDarkMode ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4"/>
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
              </svg>
            )}
          </button>

          {/* Logout button */}
          {onLogout && (
            <button
              onClick={onLogout}
              title="Log out"
              style={{
                background: 'none',
                border: `1px solid ${colors.border}`,
                borderRadius: '999px',
                height: '32px',
                padding: isMobile ? '0' : '0 10px',
                width: isMobile ? '32px' : 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
                color: colors.inactiveIcon,
                fontSize: '12px',
                fontWeight: 600,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(239, 68, 68, 0.12)' : 'rgba(239, 68, 68, 0.08)';
                e.currentTarget.style.borderColor = isDarkMode ? '#EF4444' : '#FCA5A5';
                e.currentTarget.style.color = '#EF4444';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.color = colors.inactiveIcon;
              }}
            >
              <LogOut size={14} />
              {!isMobile && <span>Logout</span>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

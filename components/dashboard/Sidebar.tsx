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
  Sunrise
} from 'lucide-react';
import SidebarSection from './SidebarSection';

type ActiveNav = 'inbox' | 'calendar' | 'zoom' | 'daily-brief' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null;

interface SidebarProps {
  isMobile: boolean;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  activeNav: ActiveNav;
  setActiveNav: (nav: ActiveNav) => void;
  activeChannel?: string | null;
  setActiveChannel?: (channel: string | null) => void;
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
  onToggleTheme,
  activeNav,
  setActiveNav,
  activeChannel,
  setActiveChannel,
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

  const navItems = [
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'zoom', label: 'Zoom', icon: Video },
    { id: 'daily-brief', label: 'Daily Brief', icon: Sunrise },
  ];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Logo Section */}
        <div
          style={{
            padding: isMobile ? '8px 0' : '8px 4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isMobile ? 'center' : 'flex-start',
            userSelect: 'none',
          }}
        >
          {isMobile ? (
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : 'rgba(62, 83, 70, 0.12)',
              color: isDarkMode ? '#34D399' : '#3E5346',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 800,
            }}>
              E
            </div>
          ) : (
            <span style={{
              fontSize: '18px',
              fontWeight: 800,
              color: isDarkMode ? '#34D399' : '#3E5346',
              letterSpacing: '0.5px',
            }}>
              ENGRAM AI
            </span>
          )}
        </div>

        {/* Primary Navigation Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {navItems.map(item => {
            const IconComp = item.icon;
            const isActive = item.id === 'email' 
              ? (activeNav === 'inbox' && activeChannel === 'email')
              : item.id === 'calendar'
              ? (activeNav === 'calendar')
              : item.id === 'zoom'
              ? (activeNav === 'zoom')
              : (activeNav === 'daily-brief');

            const handleNavClick = () => {
              if (item.id === 'email') {
                setActiveNav('inbox');
                setActiveChannel?.('email');
              } else if (item.id === 'calendar') {
                setActiveNav('calendar');
                setActiveChannel?.(null);
              } else if (item.id === 'zoom') {
                setActiveNav('zoom');
                setActiveChannel?.(null);
              } else if (item.id === 'daily-brief') {
                setActiveNav('daily-brief');
                setActiveChannel?.(null);
              }
            };

            return (
              <button
                key={item.id}
                onClick={handleNavClick}
                style={{
                  height: '46px',
                  padding: isMobile ? '0' : '0 16px',
                  borderRadius: '10px',
                  backgroundColor: isActive ? colors.activeBg : 'transparent',
                  border: isActive ? `1px solid ${colors.border}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isMobile ? 'center' : 'flex-start',
                  gap: isMobile ? '0' : '12px',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
              >
                <IconComp
                  size={20}
                  style={{
                    color: isActive ? colors.activeIcon : colors.inactiveIcon,
                    transition: 'color 0.15s ease',
                  }}
                />
                {!isMobile && (
                  <span style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: isActive ? colors.activeText : colors.inactiveText,
                    transition: 'color 0.15s ease',
                  }}>
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Manage Section */}
        <SidebarSection title="Manage" isMobile={isMobile} isDarkMode={isDarkMode}>
          {manageItems.map(item => {
            const IconComp = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(isActive ? null : item.id)}
                style={{
                  height: '38px',
                  padding: isMobile ? '0' : '0 12px',
                  borderRadius: '8px',
                  backgroundColor: isActive ? colors.activeBg : 'transparent',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isMobile ? 'center' : 'flex-start',
                  gap: isMobile ? '0' : '9px',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  transition: 'background 0.12s ease',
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
                    color: isActive ? colors.activeText : colors.inactiveText,
                  }}>
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </SidebarSection>
      </div>

      {/* Bottom Items (Theme toggle) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button
          onClick={onToggleTheme}
          style={{
            height: '38px',
            padding: isMobile ? '0' : '0 12px',
            borderRadius: '8px',
            backgroundColor: 'transparent',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isMobile ? 'center' : 'flex-start',
            gap: isMobile ? '0' : '9px',
            cursor: 'pointer',
            width: '100%',
            textAlign: 'left',
            transition: 'background 0.12s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.switcherBg; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#F59E0B' }}>
                <circle cx="12" cy="12" r="4"/>
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
              </svg>
              {!isMobile && <span style={{ fontSize: '14px', fontWeight: 500, color: colors.labelText, marginLeft: '9px' }}>Light Mode</span>}
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#4F46E5' }}>
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
              </svg>
              {!isMobile && <span style={{ fontSize: '14px', fontWeight: 500, color: colors.labelText, marginLeft: '9px' }}>Dark Mode</span>}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

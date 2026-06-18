'use client';

import React, { useState } from 'react';
import { Mail, Calendar, Video, Sunrise, LogOut } from 'lucide-react';

export const ICON_RAIL_WIDTH = 56;

type ActiveNav = 'inbox' | 'calendar' | 'zoom' | 'daily-brief' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null;

interface IconRailProps {
  isDarkMode: boolean;
  activeNav: ActiveNav;
  activeChannel?: string | null;
  setActiveNav: (nav: ActiveNav) => void;
  setActiveChannel?: (channel: string | null) => void;
  onToggleTheme: () => void;
  onLogout?: () => void;
  userName?: string;
  userInitials?: string;
}

const navItems = [
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'zoom', label: 'Zoom', icon: Video },
  { id: 'daily-brief', label: 'Daily Brief', icon: Sunrise },
] as const;

function RailIconButton({
  title,
  ariaLabel,
  onClick,
  isDarkMode,
  inactiveIcon,
  hoverBg,
  activeBg,
  children,
  hoverColor,
  defaultColor,
}: {
  title: string;
  ariaLabel: string;
  onClick: () => void;
  isDarkMode: boolean;
  inactiveIcon: string;
  hoverBg?: string;
  activeBg?: string;
  children: React.ReactNode;
  hoverColor?: string;
  defaultColor?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const color = hovered && hoverColor ? hoverColor : (defaultColor ?? inactiveIcon);
  const bg = hovered ? (hoverBg ?? (isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)')) : (activeBg ?? 'transparent');

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 40,
        height: 40,
        borderRadius: 10,
        border: '1px solid transparent',
        backgroundColor: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        color,
        transition: 'background-color 0.2s ease, color 0.2s ease',
      }}
    >
      {children}
    </button>
  );
}

export default function IconRail({
  isDarkMode,
  activeNav,
  activeChannel,
  setActiveNav,
  setActiveChannel,
  onToggleTheme,
  onLogout,
  userName = 'User',
  userInitials = 'U',
}: IconRailProps) {
  const railBg = isDarkMode ? '#09090A' : '#EFEBE3';
  const border = isDarkMode ? '#2A2B2E' : '#DFDAD0';
  const activeBg = isDarkMode ? 'rgba(16, 185, 129, 0.18)' : 'rgba(62, 83, 70, 0.14)';
  const activeIcon = isDarkMode ? '#34D399' : '#3E5346';
  const inactiveIcon = isDarkMode ? '#64748B' : '#928E85';
  const logoutHoverBg = isDarkMode ? 'rgba(239, 68, 68, 0.12)' : 'rgba(239, 68, 68, 0.08)';
  const logoutHoverColor = isDarkMode ? '#F87171' : '#EF4444';
  const themeHoverBg = isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';

  return (
    <div
      style={{
        width: ICON_RAIL_WIDTH,
        height: '100%',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: railBg,
        borderRight: `1px solid ${border}`,
        padding: '14px 0 16px',
        boxSizing: 'border-box',
      }}
    >
      {/* Logo mark */}
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : 'rgba(62, 83, 70, 0.12)',
          color: activeIcon,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 13,
          fontWeight: 800,
          marginBottom: 20,
          userSelect: 'none',
          flexShrink: 0,
        }}
        title="Engram AI"
      >
        E
      </div>

      {/* Primary nav — icon only */}
      <nav
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          flex: 1,
          width: '100%',
          padding: '0 8px',
          minHeight: 0,
        }}
      >
        {navItems.map((item) => {
          const IconComp = item.icon;
          const isActive =
            item.id === 'email'
              ? activeNav === 'inbox' && activeChannel === 'email'
              : item.id === 'calendar'
              ? activeNav === 'calendar'
              : item.id === 'zoom'
              ? activeNav === 'zoom'
              : activeNav === 'daily-brief';

          const handleClick = () => {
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
              type="button"
              onClick={handleClick}
              title={item.label}
              aria-label={item.label}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                border: isActive ? `1px solid ${isDarkMode ? 'rgba(52, 211, 153, 0.35)' : 'rgba(62, 83, 70, 0.3)'}` : '1px solid transparent',
                backgroundColor: isActive ? activeBg : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
                color: isActive ? activeIcon : inactiveIcon,
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {isActive && (
                <span
                  style={{
                    position: 'absolute',
                    left: -8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 3,
                    height: 18,
                    borderRadius: 99,
                    backgroundColor: activeIcon,
                  }}
                />
              )}
              <IconComp size={20} strokeWidth={isActive ? 2.25 : 2} />
            </button>
          );
        })}
      </nav>

      {/* Bottom: avatar, then theme + logout */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          flexShrink: 0,
          marginTop: 'auto',
          paddingTop: 12,
        }}
      >
        <div
          title={userName}
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #374151 0%, #1F2937 100%)',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: isDarkMode ? '0 0 0 2px rgba(255,255,255,0.06)' : '0 0 0 2px rgba(0,0,0,0.06)',
          }}
        >
          {userInitials.slice(0, 2).toUpperCase()}
        </div>

        <RailIconButton
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          ariaLabel={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={onToggleTheme}
          isDarkMode={isDarkMode}
          inactiveIcon={inactiveIcon}
          hoverBg={themeHoverBg}
        >
          {isDarkMode ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
            </svg>
          )}
        </RailIconButton>

        {onLogout && (
          <RailIconButton
            title="Log out"
            ariaLabel="Log out"
            onClick={onLogout}
            isDarkMode={isDarkMode}
            inactiveIcon={inactiveIcon}
            hoverBg={logoutHoverBg}
            hoverColor={logoutHoverColor}
            defaultColor={inactiveIcon}
          >
            <LogOut size={18} />
          </RailIconButton>
        )}
      </div>
    </div>
  );
}

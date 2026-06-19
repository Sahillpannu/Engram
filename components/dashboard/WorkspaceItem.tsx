'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { workspaceActiveStyle, workspaceActiveTextColor } from './sidebarStyles';

interface WorkspaceItemProps {
  label: string;
  icon: LucideIcon;
  value: string;
  isActive: boolean;
  onClick: () => void;
  isMobile?: boolean;
  isDarkMode?: boolean;
  badgeCount?: number;
}

export default function WorkspaceItem({
  label,
  icon: IconComp,
  isActive,
  onClick,
  isMobile = false,
  isDarkMode = true,
  badgeCount,
}: WorkspaceItemProps) {
  const textColor = workspaceActiveTextColor(isDarkMode, isActive);
  const activeStyles = workspaceActiveStyle(isDarkMode, isActive);
  const hoverBackground = isDarkMode ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)';

  const [isHovered, setIsHovered] = React.useState(false);
  const showBadge = badgeCount !== undefined && badgeCount > 0;

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="transition-all duration-200 ease-in-out"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: isMobile ? 'center' : 'flex-start',
        width: '100%',
        height: '40px',
        padding: isMobile ? '0' : '0 12px',
        borderRadius: '10px',
        backgroundColor: isActive ? activeStyles.backgroundColor : (isHovered ? hoverBackground : 'transparent'),
        border: activeStyles.border,
        cursor: 'pointer',
        gap: '10px',
        outline: 'none',
        color: textColor,
        userSelect: 'none',
        transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
      }}
      title={label}
    >
      <IconComp
        size={18}
        style={{
          color: textColor,
          flexShrink: 0,
        }}
      />
      {!isMobile && (
        <>
          <span
            style={{
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              flex: 1,
              textAlign: 'left',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {label}
          </span>
          {showBadge && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                minWidth: '20px',
                height: '20px',
                padding: '0 6px',
                borderRadius: '10px',
                backgroundColor: isDarkMode ? 'rgba(249, 115, 22, 0.15)' : 'rgba(234, 88, 12, 0.12)',
                color: isDarkMode ? '#F97316' : '#EA580C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {badgeCount > 99 ? '99+' : badgeCount}
            </span>
          )}
        </>
      )}
    </button>
  );
}

'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface WorkspaceItemProps {
  label: string;
  icon: LucideIcon;
  value: string;
  isActive: boolean;
  onClick: () => void;
  isMobile?: boolean;
  isDarkMode?: boolean;
}

export default function WorkspaceItem({
  label,
  icon: IconComp,
  value,
  isActive,
  onClick,
  isMobile = false,
  isDarkMode = true,
}: WorkspaceItemProps) {
  // Styles for text and icon color
  const textColor = isActive 
    ? '#FFFFFF' 
    : (isDarkMode ? '#BDBDBD' : '#615E56');

  const activeBackground = 'linear-gradient(90deg, rgba(62, 83, 70, 0.85), rgba(33, 46, 38, 0.85))';
  const hoverBackground = isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

  const [isHovered, setIsHovered] = React.useState(false);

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
        height: '44px',
        padding: isMobile ? '0' : '12px 16px',
        borderRadius: '12px',
        background: isActive ? activeBackground : (isHovered ? hoverBackground : 'transparent'),
        border: 'none',
        cursor: 'pointer',
        gap: '12px',
        outline: 'none',
        color: textColor,
        userSelect: 'none',
      }}
      title={label}
    >
      <IconComp
        size={20}
        style={{
          color: textColor,
          flexShrink: 0,
          transition: 'color 200ms ease-in-out',
        }}
      />
      {!isMobile && (
        <span
          style={{
            fontSize: '14px',
            fontWeight: isActive ? 600 : 500,
            transition: 'color 200ms ease-in-out',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </span>
      )}
    </button>
  );
}

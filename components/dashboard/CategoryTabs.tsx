'use client';

import React from 'react';
import { Mail, Megaphone, Users, Bell } from 'lucide-react';

export type Category = 'primary' | 'promotions' | 'social' | 'updates';

interface CategoryTabsProps {
  activeTab: Category;
  onChange: (tab: Category) => void;
  isDarkMode: boolean;
  disabled?: boolean;
}

export default function CategoryTabs({
  activeTab,
  onChange,
  isDarkMode,
  disabled = false,
}: CategoryTabsProps) {
  const colors = isDarkMode
    ? {
        border: '#3A2F27',
        activeBg: 'rgba(245, 158, 11, 0.16)',
        activeText: '#F59E0B',
        inactiveText: '#C4B19C',
        hoverBg: 'rgba(245, 158, 11, 0.08)',
      }
    : {
        border: '#E8DCCB',
        activeBg: 'rgba(217,119,6,0.12)',
        activeText: '#B45309',
        inactiveText: '#6B5B4B',
        hoverBg: 'rgba(217,119,6,0.08)',
      };

  const categories = [
    { id: 'primary', label: 'Primary', icon: Mail },
    { id: 'promotions', label: 'Promotions', icon: Megaphone },
    { id: 'social', label: 'Social', icon: Users },
    { id: 'updates', label: 'Updates', icon: Bell },
  ] as const;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '20px',
        flexWrap: 'wrap',
      }}
    >
      {categories.map((cat) => {
        const IconComp = cat.icon;
        const isActive = activeTab === cat.id;

        return (
          <button
            key={cat.id}
            onClick={() => !disabled && onChange(cat.id)}
            disabled={disabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '999px',
              backgroundColor: isActive ? colors.activeBg : 'transparent',
              border: `1px solid ${isActive ? colors.border : 'transparent'}`,
              color: isActive ? colors.activeText : colors.inactiveText,
              fontWeight: isActive ? 600 : 500,
              fontSize: '13px',
              cursor: disabled ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              outline: 'none',
              opacity: disabled && !isActive ? 0.5 : 1,
              boxShadow: isActive && !isDarkMode ? '0 4px 16px rgba(90,55,20,0.08)' : 'none',
            }}
            onMouseEnter={(e) => {
              if (!isActive && !disabled) {
                e.currentTarget.style.backgroundColor = colors.hoverBg;
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive && !disabled) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <IconComp
              size={15}
              style={{
                color: isActive ? colors.activeText : colors.inactiveText,
                strokeWidth: isActive ? 2.5 : 2,
              }}
            />
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}

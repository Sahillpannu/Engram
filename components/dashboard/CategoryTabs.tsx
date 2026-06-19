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
        border: '#2A2B2E',
        activeBg: '#0D0D0D',
        activeText: '#F97316',
        inactiveText: '#94A3B8',
        hoverBg: 'rgba(255, 255, 255, 0.03)',
      }
    : {
        border: '#DDD9D0',
        activeBg: '#FFFFFF',
        activeText: '#EA580C',
        inactiveText: '#615E56',
        hoverBg: 'rgba(0, 0, 0, 0.03)',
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
              borderRadius: '8px',
              backgroundColor: isActive ? colors.activeBg : 'transparent',
              border: `1px solid ${isActive ? colors.border : 'transparent'}`,
              color: isActive ? colors.activeText : colors.inactiveText,
              fontWeight: isActive ? 600 : 500,
              fontSize: '13px',
              cursor: disabled ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
              outline: 'none',
              opacity: disabled && !isActive ? 0.5 : 1,
              boxShadow: isActive && !isDarkMode ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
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

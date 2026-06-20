'use client';

import React from 'react';
import { sidebarSectionLabelStyle } from './sidebarStyles';

interface SidebarSectionProps {
  title?: string;
  children: React.ReactNode;
  isMobile?: boolean;
  isDarkMode?: boolean;
}

export default function SidebarSection({
  title,
  children,
  isMobile = false,
  isDarkMode = true,
}: SidebarSectionProps) {
  const labelColor = isDarkMode ? '#A7896A' : '#9A7D62';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {title && !isMobile && (
        <div
          style={{
            ...sidebarSectionLabelStyle(labelColor),
            margin: '16px 0 6px 12px',
          }}
        >
          {title}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {children}
      </div>
    </div>
  );
}

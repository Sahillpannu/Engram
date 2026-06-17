'use client';

import React from 'react';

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
  const labelColor = isDarkMode ? '#475569' : '#9A958C';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {title && !isMobile && (
        <div
          style={{
            fontSize: '11px',
            fontWeight: 700,
            color: labelColor,
            textTransform: 'uppercase',
            letterSpacing: '0.7px',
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

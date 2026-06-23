'use client';

import React from 'react';

interface SectionHeaderProps {
  label: string;
  title: React.ReactNode;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({ label, title, subtitle, align = 'left' }: SectionHeaderProps) {
  return (
    <div
      style={{
        marginBottom: 72,
        textAlign: align,
        maxWidth: align === 'center' ? 640 : 680,
        margin: align === 'center' ? '0 auto 72px' : '0 0 72px',
      }}
    >
      <p
        style={{
          fontSize: 11,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'var(--landing-accent, #d97706)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          justifyContent: align === 'center' ? 'center' : 'flex-start',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 600,
        }}
      >
        <span
          style={{
            display: 'inline-block',
            width: 16,
            height: 1,
            background: 'var(--landing-accent, #d97706)',
            flexShrink: 0,
          }}
        />
        {label}
      </p>
      <h2
        style={{
          fontSize: 52,
          fontWeight: 800,
          color: 'var(--landing-text, #2b2118)',
          letterSpacing: '-0.04em',
          lineHeight: 1.0,
          marginBottom: subtitle ? 20 : 0,
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{
            fontSize: 17,
            color: 'var(--landing-text-secondary, #6b5b4b)',
            lineHeight: 1.65,
            marginTop: 0,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default SectionHeader;

'use client';

import React from 'react';

export interface ActivityItem {
  id: string;
  text: string;
  time: string;
  type: 'info' | 'success' | 'alert';
}

interface BrainActivityProps {
  activities: ActivityItem[];
  isDarkMode: boolean;
}

export default function BrainActivity({ activities, isDarkMode }: BrainActivityProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Header with pulsing status */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            color: isDarkMode ? '#94A3B8' : '#64748B',
            letterSpacing: '1px',
          }}
        >
          LIVE UPDATES
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isDarkMode ? '#F5C038' : '#B88E10',
              display: 'inline-block',
            }}
          />
          <span style={{ fontSize: '11px', color: isDarkMode ? '#F5C038' : '#B88E10', fontWeight: 600 }}>
            Monitoring
          </span>
        </div>
      </div>

      {/* Activity Logs */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          maxHeight: '200px',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Soft bottom fade for logs */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '40px',
            background: isDarkMode 
              ? 'linear-gradient(to top, #0F172A 0%, transparent 100%)' 
              : 'linear-gradient(to top, #FFFFFF 0%, transparent 100%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        {activities.map((act) => {
          let dotColor = isDarkMode ? '#F5C038' : '#B88E10'; // Default neural gold
          if (act.type === 'success') dotColor = '#16a34a';
          if (act.type === 'alert') dotColor = isDarkMode ? '#F5C038' : '#B88E10'; // Gold

          return (
            <div
              key={act.id}
              style={{
                display: 'flex',
                gap: '8px',
                padding: '8px 10px',
                borderRadius: '8px',
                backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                border: '2px solid #000000',
                boxShadow: '2px 2px 0px #000000',
                fontSize: '12px',
                color: isDarkMode ? '#F8FAFC' : '#000000',
                fontWeight: 600,
                alignItems: 'flex-start',
                animation: 'fadeUp 0.4s ease-out forwards',
                transition: 'all 0.3s ease',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: dotColor,
                  marginTop: '5px',
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <div>{act.text}</div>
                <div style={{ fontSize: '10px', color: isDarkMode ? '#94A3B8' : '#64748B', marginTop: '2px' }}>
                  {act.time}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

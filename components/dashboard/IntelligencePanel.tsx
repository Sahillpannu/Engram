'use client';

import React, { useState } from 'react';
import { 
  ExternalLink
} from 'lucide-react';

interface IntelligencePanelProps {
  isDarkMode: boolean;
}

export default function IntelligencePanel({
  isDarkMode,
}: IntelligencePanelProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'tickets'>('profile');

  const colors = isDarkMode ? {
    bg: '#141517',            // Darker grey background
    panelBg: '#1A1B1E',       // Soft dark grey panel
    border: '#2A2B2E',
    innerBorder: '#252629',
    cardBg: '#202124',
    tabActiveBg: '#252629',
    tabInactiveBg: 'transparent',
    text: '#E2E8F0',
  } : {
    bg: '#EFECE6',            // Warm light beige background
    panelBg: '#F7F5F0',       // Soft beige panel
    border: '#DFDAD0',
    innerBorder: '#EAE5DB',
    cardBg: '#FFFFFF',
    tabActiveBg: '#FFFFFF',
    tabInactiveBg: 'transparent',
    text: '#2D2B26',
  };

  return (
    <aside
      style={{
        width: '320px',
        height: '100vh',
        backgroundColor: colors.panelBg,
        borderLeft: `1px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        right: 0,
        top: 0,
        zIndex: 40,
        overflow: 'hidden',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Top Tabs */}
      <div
        style={{
          padding: '14px 16px 12px',
          display: 'flex',
          gap: '6px',
          borderBottom: `1px solid ${colors.border}`,
          backgroundColor: colors.panelBg,
        }}
      >
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            flex: 1,
            height: '38px',
            borderRadius: '8px',
            border: activeTab === 'profile'
              ? `1px solid ${colors.border}`
              : '1px solid transparent',
            backgroundColor: activeTab === 'profile'
              ? colors.tabActiveBg
              : colors.tabInactiveBg,
            boxShadow: activeTab === 'profile' ? (isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.06)') : 'none',
            fontSize: '13px',
            fontWeight: 600,
            color: activeTab === 'profile'
              ? (isDarkMode ? '#F8FAFC' : '#111827')
              : (isDarkMode ? '#475569' : '#9CA3AF'),
            cursor: 'pointer',
            transition: 'all 0.12s ease',
          }}
        >
          Profile details
        </button>
        <button
          onClick={() => setActiveTab('tickets')}
          style={{
            flex: 1,
            height: '38px',
            borderRadius: '8px',
            border: activeTab === 'tickets'
              ? `1px solid ${colors.border}`
              : '1px solid transparent',
            backgroundColor: activeTab === 'tickets'
              ? colors.tabActiveBg
              : colors.tabInactiveBg,
            boxShadow: activeTab === 'tickets' ? (isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.06)') : 'none',
            fontSize: '13px',
            fontWeight: 600,
            color: activeTab === 'tickets'
              ? (isDarkMode ? '#F8FAFC' : '#111827')
              : (isDarkMode ? '#475569' : '#9CA3AF'),
            cursor: 'pointer',
            transition: 'all 0.12s ease',
          }}
        >
          Tickets
        </button>
      </div>

      {/* Panel Scrollable content */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '22px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          backgroundColor: isDarkMode ? colors.panelBg : colors.bg,
        }}
        className="custom-scrollbar"
      >
        {activeTab === 'profile' ? (
          <>
            {/* Information Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: isDarkMode ? '#334155' : '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                Information
              </div>

              {/* Grid fields */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0',
                fontSize: '13px',
                backgroundColor: colors.cardBg,
                borderRadius: '10px',
                border: `1px solid ${colors.border}`,
                overflow: 'hidden',
                boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: `1px solid ${colors.innerBorder}` }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Assignee</span>
                  <span style={{ fontWeight: 600, color: isDarkMode ? '#E2E8F0' : '#111827' }}>John Ab.</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: `1px solid ${colors.innerBorder}` }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Email</span>
                  <a href="mailto:sarah.mitchell@gmail.com" style={{ fontWeight: 600, color: '#4F46E5', textDecoration: 'none', fontSize: '12px' }}>
                    sarah.mitchell@gmail.com
                  </a>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: `1px solid ${colors.innerBorder}` }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Plan</span>
                  <span style={{ fontWeight: 600, color: isDarkMode ? '#E2E8F0' : '#111827' }}>Premium ($29/mo)</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: `1px solid ${colors.innerBorder}` }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>LTV</span>
                  <span style={{ fontWeight: 600, color: isDarkMode ? '#E2E8F0' : '#111827' }}>$1,450</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: `1px solid ${colors.innerBorder}` }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Joined</span>
                  <span style={{ fontWeight: 600, color: isDarkMode ? '#E2E8F0' : '#111827' }}>Mar 2021</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: `1px solid ${colors.innerBorder}` }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Priority</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: '#EA580C',
                      backgroundColor: isDarkMode ? '#2D1A0A' : '#FFF7ED',
                      border: isDarkMode ? '1px solid #7C2D12' : '1px solid #FED7AA',
                      padding: '3px 9px',
                      borderRadius: '5px',
                      fontSize: '12px',
                    }}
                  >
                    High
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: `1px solid ${colors.innerBorder}` }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Segment</span>
                  <span style={{ fontWeight: 600, color: isDarkMode ? '#E2E8F0' : '#111827' }}>North America</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px' }}>
                  <span style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Language</span>
                  <span style={{ fontWeight: 600, color: isDarkMode ? '#E2E8F0' : '#111827' }}>English</span>
                </div>
              </div>
            </div>

            {/* Orders / Billing Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: isDarkMode ? '#334155' : '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                Orders / Billing
              </div>

              <div
                style={{
                  padding: '16px',
                  borderRadius: '10px',
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.border}`,
                  boxShadow: isDarkMode ? 'none' : '0 1px 4px rgba(0,0,0,0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #635BFF 0%, #4F46E5 100%)',
                      color: '#FFFFFF',
                      fontSize: '14px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(99,91,255,0.35)',
                    }}
                  >
                    S
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: isDarkMode ? '#F8FAFC' : '#111827', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      Last payment
                      <ExternalLink size={11} style={{ color: isDarkMode ? '#475569' : '#9CA3AF' }} />
                    </span>
                    <span style={{ fontSize: '11px', color: isDarkMode ? '#475569' : '#9CA3AF' }}>Sep 8, 2025</span>
                  </div>
                </div>
                <span style={{ fontSize: '17px', fontWeight: 700, color: isDarkMode ? '#F8FAFC' : '#111827', letterSpacing: '-0.3px' }}>
                  $29
                </span>
              </div>
            </div>

            {/* AI Insights Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: isDarkMode ? '#334155' : '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                AI Insights
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.border}`,
                  boxShadow: isDarkMode ? 'none' : '0 1px 4px rgba(0,0,0,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <p style={{ fontSize: '12px', color: isDarkMode ? '#94A3B8' : '#374151', margin: 0, lineHeight: '1.6' }}>
                  Summary: Double charge detected on today&apos;s payment. Refund already initiated. Customer is frustrated but polite.
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${colors.innerBorder}`, paddingTop: '10px' }}>
                  <span style={{ fontSize: '12px', color: isDarkMode ? '#64748B' : '#9CA3AF', fontWeight: 500 }}>Status</span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#FFFFFF',
                      background: 'linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      letterSpacing: '0.1px',
                    }}
                  >
                    Resolved
                  </span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center', padding: '40px 10px', textAlign: 'center' }}>
            <span style={{ fontSize: '20px' }}>🎫</span>
            <span style={{ fontSize: '13px', fontWeight: 600, color: isDarkMode ? '#CBD5E1' : '#374151' }}>No related tickets</span>
            <span style={{ fontSize: '11px', color: '#9CA3AF' }}>All requests from this user are currently closed.</span>
          </div>
        )}
      </div>
    </aside>
  );
}

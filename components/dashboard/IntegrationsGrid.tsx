'use client';

import React from 'react';
import { Connector } from './MemorySidebar';
import { MoreHorizontal, Check, RefreshCw } from 'lucide-react';

// Inline SVGs for Integration Logos
const GmailLogo = () => (
  <svg viewBox="0 0 48 48" width="28" height="28">
    <path fill="#4285F4" d="M45 16.2V38c0 2.2-1.8 4-4 4H34V16.2l11 0z" />
    <path fill="#34A853" d="M14 42H7c-2.2 0-4-1.8-4-4V16.2l11 25.8z" />
    <path fill="#FBBC05" d="M3 16.2V9c0-2.2 1.8-4 4-4h7v11.2H3z" />
    <path fill="#EA4335" d="M45 16.2H34V5h7c2.2 0 4 1.8 4 4v7.2z" />
    <path fill="#C5221F" d="M34 5L24 13 14 5v11.2h20V5z" />
  </svg>
);

const CalendarLogo = () => (
  <svg viewBox="0 0 48 48" width="28" height="28">
    <path fill="#4285F4" d="M38 42H10c-2.2 0-4-1.8-4-4V10c0-2.2 1.8-4 4-4h28c2.2 0 4 1.8 4 4v28c0 2.2-1.8 4-4 4z" />
    <path fill="#FFF" d="M12 12h24v24H12z" />
    <path fill="#EAEAEA" d="M12 12h24v6H12z" />
    <text x="24" y="32" fill="#4285F4" fontSize="15" fontWeight="bold" textAnchor="middle" fontFamily="Inter, sans-serif">31</text>
  </svg>
);

const ZoomLogo = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
    <rect width="24" height="24" rx="6" fill="#2D8CFF"/>
    <path d="M6 9a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9z" fill="#FFFFFF"/>
    <path d="M15.5 10.556l2.368-1.579A.5.5 0 0 1 18.67 9.38v5.24a.5.5 0 0 1-.802.403l-2.368-1.578v-2.89z" fill="#FFFFFF"/>
  </svg>
);

const NotionLogo = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
    <path fillRule="evenodd" clipRule="evenodd" d="M4.2 3h15.6c.7 0 1.2.5 1.2 1.2v15.6c0 .7-.5 1.2-1.2 1.2H4.2A1.2 1.2 0 0 1 3 19.8V4.2C3 3.5 3.5 3 4.2 3zm2.5 3.5V17c0 .3.2.5.5.5h.7c.3 0 .5-.2.5-.5V8.2l7.2 9.2c.2.3.5.4.8.4h1.4c.3 0 .5-.2.5-.5V7c0-.3-.2-.5-.5-.5h-.7c-.3 0-.5.2-.5.5v8.5L9.1 6.3C8.9 6 8.6 6 8.3 6H7.2c-.3 0-.5.2-.5.5z" fill="#000000"/>
  </svg>
);

const FirefliesLogo = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
    <rect width="24" height="24" rx="6" fill="#7C3AED"/>
    <path d="M12 7l1.2 3.5L16.7 12l-3.5 1.2L12 16.7l-1.2-3.5L7.3 12l3.5-1.2L12 7z" fill="#FFFFFF"/>
    <circle cx="9" cy="12" r="1.5" fill="#FFE2E2" opacity="0.8"/>
    <circle cx="15" cy="12" r="1.5" fill="#FFFBE2" opacity="0.8"/>
  </svg>
);

const SlackLogo = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
    <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zM6.302 15.165a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.52H8.822a2.528 2.528 0 0 1-2.52-2.52v-5.043z" fill="#E01E5A"/>
    <path d="M8.822 5.042a2.528 2.528 0 0 1-2.52-2.52 2.528 2.528 0 0 1 2.52-2.522 2.528 2.528 0 0 1 2.52 2.522v2.52h-2.52zM8.822 6.302a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.52-2.522H3.778a2.528 2.528 0 0 1-2.522-2.52V8.822a2.528 2.528 0 0 1 2.522-2.52h5.043z" fill="#36C5F0"/>
    <path d="M18.958 8.822a2.528 2.528 0 0 1 2.52-2.52 2.528 2.528 0 0 1 2.522 2.52 2.528 2.528 0 0 1-2.522 2.52h-2.52v-2.52zM17.698 8.822a2.528 2.528 0 0 1-2.52 2.52h-5.043a2.528 2.528 0 0 1-2.522-2.52V3.778a2.528 2.528 0 0 1 2.522-2.522h5.043a2.528 2.528 0 0 1 2.52 2.522v5.044z" fill="#2EB67D"/>
    <path d="M15.165 18.958a2.528 2.528 0 0 1 2.52 2.52 2.528 2.528 0 0 1-2.52 2.522 2.528 2.528 0 0 1-2.52-2.522v-2.52h2.52zM15.165 17.698a2.528 2.528 0 0 1-2.52-2.52v-5.043a2.528 2.528 0 0 1 2.52-2.522h5.043a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.52H15.165z" fill="#ECB22E"/>
  </svg>
);

interface IntegrationsGridProps {
  connectors: Connector[];
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
  isDarkMode: boolean;
  isMobile?: boolean;
}

export default function IntegrationsGrid({
  connectors,
  onConnect,
  onDisconnect,
  isDarkMode,
  isMobile = false,
}: IntegrationsGridProps) {
  
  // Render logo based on connector icon string
  const renderLogo = (icon: string) => {
    switch (icon) {
      case 'gmail':
        return <GmailLogo />;
      case 'calendar':
        return <CalendarLogo />;
      case 'zoom':
        return <ZoomLogo />;
      case 'notion':
        return <NotionLogo />;
      case 'fireflies':
        return <FirefliesLogo />;
      case 'slack':
        return <SlackLogo />;
      default:
        return (
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '11px',
            fontWeight: 700,
            color: isDarkMode ? '#94A3B8' : '#475569',
          }}>
            INT
          </div>
        );
    }
  };

  const getServiceColor = (icon: string) => {
    switch (icon) {
      case 'gmail': return '#EA4335';
      case 'calendar': return '#4285F4';
      case 'zoom': return '#2D8CFF';
      case 'notion': return '#000000';
      case 'fireflies': return '#7C3AED';
      case 'slack': return '#4A154B';
      default: return '#6366F1';
    }
  };

  return (
    <div
      style={{
        flex: 1,
        padding: isMobile ? '24px 16px' : '40px 32px',
        overflowY: 'auto',
        backgroundColor: isDarkMode ? '#0B131A' : '#FAFBFC',
      }}
      className="custom-scrollbar"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 700,
          color: isDarkMode ? '#F8FAFC' : '#111827',
          margin: 0,
          letterSpacing: '-0.3px',
        }}>
          Integrations
        </h1>
        <button
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '6px',
            color: isDarkMode ? '#64748B' : '#9CA3AF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = isDarkMode ? '#1E293B' : '#F1F3F5'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '20px',
        paddingBottom: '40px',
      }}>
        {connectors.map((conn) => {
          const isConnected = conn.status === 'connected';
          const isConnecting = conn.status === 'connecting';
          
          return (
            <div
              key={conn.id}
              style={{
                borderRadius: '12px',
                border: isDarkMode ? '1px solid #1E293B' : '1px solid #EAEAEA',
                backgroundColor: isDarkMode ? '#111827' : '#FFFFFF',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.02)',
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = isDarkMode ? 'none' : '0 4px 12px rgba(0,0,0,0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.02)';
              }}
            >
              <div>
                {/* Header Row: Logo, Title, Tick Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9',
                      border: isDarkMode ? '1px solid #334155' : '1px solid #E2E8F0',
                    }}>
                      {renderLogo(conn.icon)}
                    </div>
                    <span style={{
                      fontSize: '16px',
                      fontWeight: 600,
                      color: isDarkMode ? '#F8FAFC' : '#111827',
                    }}>
                      {conn.name}
                    </span>
                  </div>

                  {isConnected && (
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#10B981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                </div>

                {/* Description */}
                <p style={{
                  fontSize: '13px',
                  lineHeight: '1.6',
                  color: isDarkMode ? '#94A3B8' : '#4B5563',
                  margin: '0 0 24px 0',
                  minHeight: '40px',
                }}>
                  {conn.details}
                </p>
              </div>

              {/* Bottom Action Row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: isConnected ? '#10B981' : isConnecting ? '#EAB308' : (isDarkMode ? '#64748B' : '#9CA3AF'),
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  {conn.status}
                </span>

                {isConnecting ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '120px' }}>
                    <div style={{ flex: 1, height: '4px', backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${conn.progress}%`,
                        height: '100%',
                        backgroundColor: '#6366F1',
                        transition: 'width 0.15s ease',
                      }} />
                    </div>
                    <RefreshCw size={12} className="animate-spin" style={{ color: '#6366F1' }} />
                  </div>
                ) : (
                  <button
                    onClick={() => isConnected ? onDisconnect(conn.id) : onConnect(conn.id)}
                    style={{
                      padding: '7px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: isConnected 
                        ? (isDarkMode ? '#1E293B' : '#F3F4F6')
                        : '#6366F1',
                      color: isConnected 
                        ? (isDarkMode ? '#CBD5E1' : '#4B5563')
                        : '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = isConnected
                        ? (isDarkMode ? '#334155' : '#E5E7EB')
                        : '#4F46E5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = isConnected
                        ? (isDarkMode ? '#1E293B' : '#F3F4F6')
                        : '#6366F1';
                    }}
                  >
                    {isConnected ? 'Disconnect' : 'Connect'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

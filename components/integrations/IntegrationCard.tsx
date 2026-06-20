'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Plug, PlugZap, CheckCircle2, AlertCircle, MoreHorizontal, Trash2 } from 'lucide-react';
import { renderIntegrationLogo } from './logos';

export interface IntegrationApp {
  id: string;
  name: string;
  icon: string;
  category: string;
  categories: string[];
  description: string;
  status: 'connected' | 'not_connected' | 'connecting' | 'error';
  lastSynced?: Date;
  isFavorite?: boolean;
  keywords?: string[];
  popularity?: number;
  connectedAt?: Date;
  recommended?: boolean;
  /** true when no Corsair plugin is available yet for this integration */
  comingSoon?: boolean;
}

interface IntegrationCardProps {
  app: IntegrationApp;
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  isDarkMode: boolean;
}

const formatLastSynced = (date?: Date) => {
  if (!date) return 'Never';
  const mins = Math.floor((new Date().getTime() - date.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
};

export const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 320, damping: 26 },
  },
} as const;

const memorySourceLabel = (appName: string): string | null => {
  const normalized = appName.toLowerCase();
  if (normalized.includes('gmail')) return 'Your letters';
  if (normalized.includes('calendar')) return 'Your moments';
  if (normalized.includes('drive')) return 'Your documents';
  if (normalized.includes('zoom') || normalized.includes('meet')) return 'Your conversations';
  return null;
};

export default function IntegrationCard({
  app,
  onConnect,
  onDisconnect,
  onToggleFavorite,
  isDarkMode,
}: IntegrationCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const isConnected = app.status === 'connected';
  const isConnecting = app.status === 'connecting';
  const isError = app.status === 'error';
  const isComingSoon = app.comingSoon === true;

  const colors = isDarkMode ? {
    cardBg: '#241D18',
    cardBorder: '#3A2F27',
    cardBorderHover: '#F59E0B',
    logoBg: '#2B221C',
    logoBorder: '#3A2F27',
    titleText: '#F4E6D5',
    descriptionText: '#C4B19C',
    footerText: '#B7A795',
    buttonBg: '#2B221C',
    buttonBorder: '#3A2F27',
    buttonText: '#EADCCF',
    buttonHoverBg: '#33271E',
    buttonHoverBorder: '#F59E0B',
    buttonHoverText: '#F4E6D5',
    menuBg: '#2B221C',
    menuBorder: '#3A2F27',
    menuText: '#EADCCF',
    menuHoverBg: '#33271E',
  } : {
    cardBg: '#FFFDF9',
    cardBorder: '#E8DCCB',
    cardBorderHover: '#D97706',
    logoBg: '#F8F3EB',
    logoBorder: '#E8DCCB',
    titleText: '#2D2B26',
    descriptionText: '#6B5B4B',
    footerText: '#8E765F',
    buttonBg: '#F8F3EB',
    buttonBorder: '#E8DCCB',
    buttonText: '#6B5B4B',
    buttonHoverBg: '#F3ECE3',
    buttonHoverBorder: '#D97706',
    buttonHoverText: '#2D2B26',
    menuBg: '#FFFDF9',
    menuBorder: '#E8DCCB',
    menuText: '#2D2B26',
    menuHoverBg: '#F8F3EB',
  };

  return (
    <motion.div
      variants={cardVariants}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        padding: '16px',
        borderRadius: '20px',
        border: `1px solid ${colors.cardBorder}`,
        backgroundColor: colors.cardBg,
        cursor: 'pointer',
        minHeight: '148px',
        transition: 'box-shadow 0.3s ease, border-color 0.3s ease, transform 0.3s ease',
      }}
      whileHover={{
        y: -2,
        boxShadow: isDarkMode
          ? '0 10px 28px rgba(0,0,0,0.4)'
          : '0 12px 40px rgba(90,55,20,0.08)',
        borderColor: colors.cardBorderHover,
      }}
    >
      {/* ── Top Row: Logo + Status Badge ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        {/* Logo */}
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '9px',
            border: `1px solid ${colors.logoBorder}`,
            backgroundColor: colors.logoBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {renderIntegrationLogo(app.icon, isDarkMode, 22)}
        </div>

        {/* Status chip + menu button row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {/* Status chip */}
          {isConnected && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '10.5px',
                fontWeight: 600,
                letterSpacing: '0.01em',
                padding: '3px 8px',
                borderRadius: '99px',
                backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.16)' : '#FFF1E0',
                color: isDarkMode ? '#F59E0B' : '#B45309',
                border: `1px solid ${isDarkMode ? 'rgba(245, 158, 11, 0.28)' : 'rgba(217, 119, 6, 0.2)'}`,
              }}
            >
              <CheckCircle2 size={9} strokeWidth={2.5} />
              ✓ Connected
            </span>
          )}
          {isError && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '10.5px',
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: '99px',
                backgroundColor: isDarkMode ? 'rgba(239, 68, 68, 0.12)' : '#FEF2F2',
                color: isDarkMode ? '#F87171' : '#DC2626',
                border: `1px solid ${isDarkMode ? 'rgba(248, 113, 113, 0.2)' : '#FECACA'}`,
              }}
            >
              <AlertCircle size={9} strokeWidth={2.5} />
              Error
            </span>
          )}
          {isConnecting && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '10.5px',
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: '99px',
                backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.12)' : '#FFFBEB',
                color: isDarkMode ? '#FCD34D' : '#D97706',
                border: `1px solid ${isDarkMode ? 'rgba(252, 211, 77, 0.2)' : '#FDE68A'}`,
              }}
            >
              <RefreshCw size={9} className="animate-spin" />
              Syncing
            </span>
          )}

          {/* ⋯ menu for connected */}
          {isConnected && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  color: colors.footerText,
                  transition: 'background-color 0.15s',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = colors.logoBg; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
              >
                <MoreHorizontal size={14} />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <>
                    <div
                      style={{ position: 'fixed', inset: 0, zIndex: 30 }}
                      onClick={(e) => { e.stopPropagation(); setShowMenu(false); }}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 4 }}
                      transition={{ duration: 0.1 }}
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: '28px',
                        width: '140px',
                        backgroundColor: colors.menuBg,
                        border: `1px solid ${colors.menuBorder}`,
                        borderRadius: '10px',
                        boxShadow: isDarkMode ? '0 8px 24px rgba(0,0,0,0.5)' : '0 6px 20px rgba(0,0,0,0.12)',
                        zIndex: 50,
                        padding: '4px',
                        overflow: 'hidden',
                      }}
                    >
                      <button
                        onClick={(e) => { e.stopPropagation(); setShowMenu(false); onConnect(app.id); }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '7px 10px',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: colors.menuText,
                          backgroundColor: 'transparent',
                          border: 'none',
                          borderRadius: '7px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background-color 0.12s',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = colors.menuHoverBg; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
                      >
                        <RefreshCw size={12} />
                        Sync now
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setShowMenu(false); onDisconnect(app.id); }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '7px 10px',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#EF4444',
                          backgroundColor: 'transparent',
                          border: 'none',
                          borderRadius: '7px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background-color 0.12s',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = isDarkMode ? 'rgba(239,68,68,0.1)' : '#FEF2F2'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
                      >
                        <Trash2 size={12} />
                        Disconnect
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* ── App Name ── */}
      <h3
        style={{
          fontSize: '13.5px',
          fontWeight: 600,
          letterSpacing: '-0.01em',
          lineHeight: 1.3,
          color: colors.titleText,
          margin: 0,
          marginBottom: '2px',
        }}
      >
        {app.name}
      </h3>
      {memorySourceLabel(app.name) && (
        <p
          style={{
            margin: '0 0 6px 0',
            fontSize: '11px',
            fontWeight: 600,
            color: isDarkMode ? '#F59E0B' : '#B45309',
          }}
        >
          {memorySourceLabel(app.name)}
        </p>
      )}

      {/* ── Description ── */}
      <p
        style={{
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: 1.5,
          color: colors.descriptionText,
          margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flex: 1,
        }}
      >
        {app.description}
      </p>

      {/* ── Footer: Last synced + Connect button ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px' }}>
        {/* Sync time / label */}
        <span
          style={{
            fontSize: '10.5px',
            fontWeight: 400,
            color: colors.footerText,
          }}
        >
          {isConnected ? `Synced ${formatLastSynced(app.lastSynced)}` : app.recommended ? '⭐ Recommended' : app.category}
        </span>

        {/* Coming soon badge — shown instead of Connect when plugin is unavailable */}
        {isComingSoon && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: 500,
              borderRadius: '8px',
              color: colors.footerText,
              backgroundColor: colors.logoBg,
              border: `1px solid ${colors.logoBorder}`,
              letterSpacing: '0.01em',
              fontStyle: 'italic',
            }}
          >
            Coming soon
          </span>
        )}

        {/* Action button — only shown when plugin is available and not connecting */}
        {!isComingSoon && !isConnected && !isConnecting && (
          <button
            onClick={(e) => { e.stopPropagation(); onConnect(app.id); }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 12px',
              fontSize: '11.5px',
              fontWeight: 600,
              borderRadius: '8px',
              cursor: 'pointer',
              border: `1px solid ${colors.buttonBorder}`,
              backgroundColor: colors.buttonBg,
              color: isError ? '#EF4444' : colors.buttonText,
              transition: 'all 0.15s',
              letterSpacing: '0.01em',
            }}
            onMouseEnter={(e) => {
              const btn = e.currentTarget as HTMLButtonElement;
              btn.style.backgroundColor = colors.buttonHoverBg;
              btn.style.borderColor = colors.buttonHoverBorder;
              btn.style.color = isError ? '#EF4444' : colors.buttonHoverText;
            }}
            onMouseLeave={(e) => {
              const btn = e.currentTarget as HTMLButtonElement;
              btn.style.backgroundColor = colors.buttonBg;
              btn.style.borderColor = colors.buttonBorder;
              btn.style.color = isError ? '#EF4444' : colors.buttonText;
            }}
          >
            {isError ? (
              <><AlertCircle size={11} />Reconnect</>
            ) : (
              <><Plug size={11} />Connect</>
            )}
          </button>
        )}

        {isConnecting && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '11px',
              fontWeight: 500,
              color: colors.footerText,
            }}
          >
            <RefreshCw size={10} className="animate-spin" />
            Connecting...
          </span>
        )}
      </div>
    </motion.div>
  );
}

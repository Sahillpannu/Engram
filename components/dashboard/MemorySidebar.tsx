'use client';

import React, { useState } from 'react';
import { 
  Inbox, 
  Users, 
  Activity, 
  BrainCircuit, 
  Sparkles, 
  Cpu, 
  Settings, 
  Search, 
  Plus, 
  Mail, 
  MessageSquare, 
  Video, 
  Phone, 
  ShoppingBag, 
  CreditCard,
  Clock,
  Bell,
  AlertCircle,
  Check,
  ChevronDown,
  Calendar
} from 'lucide-react';
import { IntegrationApp } from '../integrations/IntegrationCard';

export interface Connector {
  id: string;
  name: string;
  icon: 'gmail' | 'calendar' | 'zoom' | 'notion' | 'drive' | 'slack';
  status: 'connected' | 'connecting' | 'disconnected';
  progress: number;
  details: string;
  syncTime: string;
  capabilities: string[];
}

interface MemorySidebarProps {
  connectors: Connector[];
  onNewThought: () => void;
  onConnect: (id: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  isMobile?: boolean;
  activeNav: 'inbox' | 'calendar' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null;
  setActiveNav: (nav: 'inbox' | 'calendar' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null) => void;
  integrationApps?: IntegrationApp[];
  selectedCategories: string[];
  setSelectedCategories: React.Dispatch<React.SetStateAction<string[]>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeChannel?: string | null;
  setActiveChannel?: (channel: string | null) => void;
}

export default function MemorySidebar({
  connectors,
  onNewThought,
  onConnect,
  isDarkMode,
  onToggleTheme,
  isMobile = false,
  activeNav,
  setActiveNav,
  integrationApps,
  selectedCategories,
  setSelectedCategories,
  searchQuery,
  setSearchQuery,
  activeChannel,
  setActiveChannel,
}: MemorySidebarProps) {
  const [activeCategory, setActiveCategory] = useState<'open' | 'awaiting' | 'snoozed' | 'sla' | 'resolved'>('open');

  const integrationCategories = [
    { id: 'all', label: 'All' },
    { id: 'msg', label: 'Messaging & Support' },
    { id: 'ecommerce', label: 'E-commerce & Payments' },
    { id: 'crm', label: 'CRM & Sales' },
    { id: 'project', label: 'Project & Workflow' },
    { id: 'ai', label: 'AI & Automation' },
    { id: 'analytics', label: 'Analytics & Monitoring' },
    { id: 'collab', label: 'Collaboration & Docs' },
  ];

  const toggleCategory = (id: string) => {
    if (id === 'all') {
      if (selectedCategories.length === integrationCategories.length - 1) {
        setSelectedCategories([]);
      } else {
        setSelectedCategories(integrationCategories.filter(c => c.id !== 'all').map(c => c.id));
      }
    } else {
      if (selectedCategories.includes(id)) {
        setSelectedCategories(selectedCategories.filter(c => c !== id));
      } else {
        setSelectedCategories([...selectedCategories, id]);
      }
    }
  };

  // Dynamic theme palette (Greyish dark mode and warm beige light mode)
  const colors = isDarkMode ? {
    col1Bg: '#1A1B1E',        // Soft dark grey
    col2Bg: '#141517',        // Darker grey for subpanel
    border: '#2A2B2E',
    innerBorder: '#252629',
    switcherBg: '#252629',
    switcherBorder: '#2A2B2E',
    activeBg: 'rgba(99, 102, 241, 0.15)',
    activeIcon: '#818CF8',
    activeText: '#C7D2FE',
    inactiveIcon: '#64748B',
    inactiveText: '#94A3B8',
    headingText: '#F1F5F9',
    labelText: '#CBD5E1',
    sectionLabel: '#475569',
    searchBg: '#202124',
    searchBorder: '#2A2B2E',
    dmBg: '#202124',
    dmBorder: '#2A2B2E',
    dmHoverBg: '#2B2D31',
    countBg: '#252629',
    countText: '#94A3B8',
    upgradeBg: 'linear-gradient(135deg, #252629 0%, #1A1B1E 100%)',
    upgradeBtn: '#6366F1',
  } : {
    col1Bg: '#F7F5F0',        // Soft eye-friendly beige
    col2Bg: '#EFECE6',        // Darker beige for subpanel
    border: '#DDD9D0',
    innerBorder: '#E5E1D8',
    switcherBg: '#EAE5DB',
    switcherBorder: '#DFDAD0',
    activeBg: '#E6E1D6',
    activeIcon: '#4F46E5',
    activeText: '#3730A3',
    inactiveIcon: '#928E85',
    inactiveText: '#615E56',
    headingText: '#2D2B26',
    labelText: '#43403A',
    sectionLabel: '#9A958C',
    searchBg: '#EAE5DB',
    searchBorder: '#DDD9D0',
    dmBg: '#F7F5F0',
    dmBorder: '#DFDAD0',
    dmHoverBg: '#EFECE6',
    countBg: '#EAE5DB',
    countText: '#615E56',
    upgradeBg: 'linear-gradient(135deg, #EAE5DB 0%, #DFDAD0 100%)',
    upgradeBtn: '#4F46E5',
  };

  const navItems = [
    { id: 'inbox', label: 'Inbox', icon: Inbox },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ] as const;

  const manageItems = [
    { id: 'teams', label: 'Teams', icon: Users },
    { id: 'integrations', label: 'Integrations', icon: Activity },
    { id: 'knowledge', label: 'Knowledge', icon: BrainCircuit },
    { id: 'ai', label: 'AI Center', icon: Sparkles },
    { id: 'automations', label: 'Automations', icon: Cpu },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  const inboxCategories = [
    { id: 'open', label: 'Open', icon: Inbox, count: null },
    { id: 'awaiting', label: 'Awaiting', icon: Clock, count: null },
    { id: 'snoozed', label: 'Snoozed', icon: Bell, count: null },
    { id: 'sla', label: 'Overdue SLA', icon: AlertCircle, count: null },
    { id: 'resolved', label: 'Resolved', icon: Check, count: null },
  ] as const;

  const channels: Array<{
    id: string;
    label: string;
    icon: any;
    count?: number | null;
    isDot?: boolean;
    color?: string;
  }> = [
    { id: 'email', label: 'Email', icon: Mail, count: null, color: '#EA4335' },
    { id: 'chat', label: 'Chat', icon: MessageSquare, isDot: false, color: '#10B981' },
    { id: 'whatsapp', label: 'WhatsApp', icon: Phone, count: null, color: '#25D366' },
    { id: 'slack', label: 'Slack', icon: MessageSquare, count: null, color: '#4A154B' },
    { id: 'shopify', label: 'Shopify', icon: ShoppingBag, count: null, color: '#95BF47' },
    { id: 'stripe', label: 'Stripe', icon: CreditCard, count: null, color: '#635BFF' },
  ];

  const directMessages: any[] = [];

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        backgroundColor: colors.col1Bg,
        borderRight: `1px solid ${colors.border}`,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* COLUMN 1: LEFT NAVIGATION PANEL */}
      <div
        style={{
          width: isMobile ? '60px' : '200px',
          borderRight: (activeNav === 'inbox' || activeNav === 'integrations') ? `1px solid ${colors.innerBorder}` : 'none',
          display: 'flex',
          flexDirection: 'column',
          padding: isMobile ? '16px 6px 20px' : '20px 12px 20px',
          justifyContent: 'space-between',
          backgroundColor: colors.col1Bg,
          transition: 'width 0.2s ease, padding 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Workspace Switcher */}
          <div
            style={{
              padding: isMobile ? '8px 0' : '7px 10px',
              borderRadius: '8px',
              backgroundColor: colors.switcherBg,
              border: `1px solid ${colors.switcherBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: isMobile ? 'center' : 'space-between',
              cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '0' : '8px' }}>
              <div style={{
                width: '20px',
                height: '20px',
                borderRadius: '6px',
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: 700,
                color: '#FFFFFF',
                flexShrink: 0,
              }}>A</div>
              {!isMobile && (
                <span style={{ fontSize: '12px', fontWeight: 600, color: colors.headingText, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '90px' }}>
                  Agento Works...
                </span>
              )}
            </div>
            {!isMobile && <ChevronDown size={11} style={{ color: colors.inactiveIcon, flexShrink: 0 }} />}
          </div>

          {/* Navigation Group */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {navItems.map(item => {
              const IconComp = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(isActive ? null : item.id)}
                  style={{
                    height: '46px',
                    padding: isMobile ? '0' : '0 16px',
                    borderRadius: '10px',
                    backgroundColor: isActive ? colors.activeBg : 'transparent',
                    border: isActive ? `1px solid ${colors.border}` : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isMobile ? 'center' : 'flex-start',
                    gap: isMobile ? '0' : '12px',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <IconComp
                    size={20}
                    style={{
                      color: isActive ? colors.activeIcon : colors.inactiveIcon,
                      transition: 'color 0.15s ease',
                    }}
                  />
                  {!isMobile && (
                    <span style={{
                      fontSize: '16px',
                      fontWeight: 600,
                      color: isActive ? colors.activeText : colors.inactiveText,
                      transition: 'color 0.15s ease',
                    }}>
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Manage Header */}
            {!isMobile && (
              <div style={{
                fontSize: '11px',
                fontWeight: 700,
                color: colors.sectionLabel,
                textTransform: 'uppercase',
                letterSpacing: '0.7px',
                margin: '16px 0 6px 12px',
              }}>
                Manage
              </div>
            )}

            {manageItems.map(item => {
              const IconComp = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(isActive ? null : item.id)}
                  style={{
                    height: '38px',
                    padding: isMobile ? '0' : '0 12px',
                    borderRadius: '8px',
                    backgroundColor: isActive ? colors.activeBg : 'transparent',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isMobile ? 'center' : 'flex-start',
                    gap: isMobile ? '0' : '9px',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    transition: 'background 0.12s ease',
                  }}
                >
                  <IconComp
                    size={16}
                    style={{ color: isActive ? colors.activeIcon : colors.inactiveIcon }}
                  />
                  {!isMobile && (
                    <span style={{
                      fontSize: '14px',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? colors.activeText : colors.inactiveText,
                    }}>
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom items (Theme toggle) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={onToggleTheme}
            style={{
              height: '38px',
              padding: isMobile ? '0' : '0 12px',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isMobile ? 'center' : 'flex-start',
              gap: isMobile ? '0' : '9px',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
              transition: 'background 0.12s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.switcherBg; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#F59E0B' }}>
                  <circle cx="12" cy="12" r="4"/>
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
                </svg>
                {!isMobile && <span style={{ fontSize: '14px', fontWeight: 500, color: colors.labelText }}>Light Mode</span>}
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#4F46E5' }}>
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
                </svg>
                {!isMobile && <span style={{ fontSize: '14px', fontWeight: 500, color: colors.labelText }}>Dark Mode</span>}
              </>
            )}
          </button>
        </div>
      </div>

      {/* COLUMN 2: SUB-LIST PANEL */}
      {activeNav === 'inbox' && (
        <div
          style={{
            width: isMobile ? '220px' : '240px',
            backgroundColor: colors.col2Bg,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            padding: '16px 12px',
            transition: 'width 0.2s ease',
          }}
          className="custom-scrollbar"
        >
          {/* Search box */}
          <div style={{ position: 'relative', marginBottom: '18px' }}>
            <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: colors.inactiveIcon }} />
            <input
              type="text"
              placeholder="Search here"
              style={{
                width: '100%',
                height: '38px',
                borderRadius: '8px',
                border: `1px solid ${colors.searchBorder}`,
                backgroundColor: colors.searchBg,
                paddingLeft: '32px',
                fontSize: '13px',
                outline: 'none',
                color: colors.labelText,
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Inbox Heading with plus */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', padding: '0 4px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: colors.headingText }}>Inbox</span>
            <Plus size={16} style={{ color: colors.inactiveIcon, cursor: 'pointer' }} />
          </div>

          {/* Categories List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '18px' }}>
            {inboxCategories.map(cat => {
              const IconComp = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  style={{
                    height: '32px',
                    padding: '0 8px',
                    borderRadius: '6px',
                    backgroundColor: isActive ? colors.activeBg : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'background 0.1s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                    <IconComp size={14} style={{ color: isActive ? colors.activeIcon : colors.inactiveIcon }} />
                    <span style={{
                      fontSize: '13px',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? colors.activeText : colors.labelText,
                    }}>{cat.label}</span>
                  </div>
                  {cat.count !== null && (
                    <span style={{
                      fontSize: '10px',
                      color: colors.countText,
                      fontWeight: 600,
                      backgroundColor: colors.countBg,
                      padding: '1px 6px',
                      borderRadius: '99px',
                    }}>{cat.count}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Section title: Channels */}
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            color: colors.sectionLabel,
            textTransform: 'uppercase',
            letterSpacing: '0.7px',
            paddingLeft: '4px',
            marginBottom: '8px',
          }}>
            Channels
          </div>

          {/* Channels List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '18px' }}>
            {channels.map((chan, idx) => {
              const IconComp = chan.icon;
              const isChanActive = activeChannel === chan.id;
              return (
                <div
                  key={idx}
                  onClick={() => setActiveChannel?.(isChanActive ? null : chan.id)}
                  style={{
                    height: '36px',
                    padding: '0 10px',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    backgroundColor: isChanActive ? colors.activeBg : 'transparent',
                    transition: 'background 0.1s ease',
                  }}
                  onMouseEnter={(e) => { if (!isChanActive) e.currentTarget.style.backgroundColor = colors.switcherBg; }}
                  onMouseLeave={(e) => { if (!isChanActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                    <IconComp size={14} style={{ color: chan.color }} />
                    <span style={{ fontSize: '13px', fontWeight: isChanActive ? 600 : 500, color: isChanActive ? colors.activeText : colors.labelText }}>{chan.label}</span>
                  </div>
                  {chan.count && (
                    <span style={{
                      fontSize: '10px',
                      color: colors.countText,
                      fontWeight: 600,
                      backgroundColor: colors.countBg,
                      padding: '1px 6px',
                      borderRadius: '99px',
                    }}>{chan.count}</span>
                  )}
                  {chan.isDot && (
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981', flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Section title: Direct Messages */}
          {directMessages.length > 0 && (
            <>
              <div style={{
                fontSize: '11px',
                fontWeight: 700,
                color: colors.sectionLabel,
                textTransform: 'uppercase',
                letterSpacing: '0.7px',
                paddingLeft: '4px',
                marginBottom: '12px',
              }}>
                Direct Messages
              </div>

              {/* Direct Messages List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {directMessages.map((dm, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: colors.dmBg,
                      border: `1px solid ${colors.dmBorder}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      cursor: 'pointer',
                      transition: 'all 0.12s ease',
                      boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = colors.dmHoverBg;
                      e.currentTarget.style.boxShadow = isDarkMode ? 'none' : '0 2px 8px rgba(0,0,0,0.06)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = colors.dmBg;
                      e.currentTarget.style.boxShadow = isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.04)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: colors.headingText }}>{dm.name}</span>
                      <span style={{ fontSize: '10px', color: colors.inactiveIcon }}>{dm.time}</span>
                    </div>
                    <p style={{ fontSize: '12px', color: colors.inactiveText, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: '1.5' }}>
                      {dm.text}
                    </p>
                    <div style={{ display: 'flex', gap: '4px', marginTop: '3px' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 600,
                          padding: '2px 7px',
                          borderRadius: '4px',
                          backgroundColor: dm.tagColor,
                          color: dm.tagTextColor,
                          letterSpacing: '0.1px',
                        }}
                      >
                        {dm.tag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {activeNav === 'integrations' && (
        <div
          style={{
            width: isMobile ? '220px' : '240px',
            backgroundColor: colors.col2Bg,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            padding: '16px 12px',
            transition: 'width 0.2s ease',
          }}
          className="custom-scrollbar"
        >
          {/* Search box */}
          <div style={{ position: 'relative', marginBottom: '18px' }}>
            <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: colors.inactiveIcon }} />
            <input
              type="text"
              placeholder="Search here"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: '38px',
                borderRadius: '8px',
                border: `1px solid ${colors.searchBorder}`,
                backgroundColor: colors.searchBg,
                paddingLeft: '32px',
                fontSize: '13px',
                outline: 'none',
                color: colors.labelText,
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Overview Section */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', padding: '0 4px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: colors.headingText }}>Overview</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '24px' }}>
            {/* Connected */}
            <div
              style={{
                height: '32px',
                padding: '0 8px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <Check size={14} style={{ color: isDarkMode ? '#818CF8' : '#4F46E5' }} />
                <span style={{ fontSize: '13px', fontWeight: 500, color: colors.labelText }}>Connected</span>
              </div>
              <span style={{
                fontSize: '10px',
                color: isDarkMode ? '#818CF8' : '#4F46E5',
                fontWeight: 600,
                backgroundColor: isDarkMode ? 'rgba(99, 102, 241, 0.15)' : '#EEF2FF',
                padding: '1px 6px',
                borderRadius: '99px',
              }}>
                {integrationApps ? integrationApps.filter(a => a.status === 'connected').length : 0}
              </span>
            </div>

            {/* Error */}
            <div
              style={{
                height: '32px',
                padding: '0 8px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <AlertCircle size={14} style={{ color: '#EF4444' }} />
                <span style={{ fontSize: '13px', fontWeight: 500, color: colors.labelText }}>Error</span>
              </div>
              <span style={{
                fontSize: '10px',
                color: '#EF4444',
                fontWeight: 600,
                backgroundColor: isDarkMode ? '#1E1B1B' : '#FEF2F2',
                padding: '1px 6px',
                borderRadius: '99px',
              }}>
                {integrationApps ? integrationApps.filter(a => a.status === 'error').length : 0}
              </span>
            </div>

            {/* Recommended */}
            <div
              style={{
                height: '32px',
                padding: '0 8px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <Sparkles size={14} style={{ color: '#F59E0B' }} />
                <span style={{ fontSize: '13px', fontWeight: 500, color: colors.labelText }}>Recommended</span>
              </div>
              <span style={{
                fontSize: '10px',
                color: '#D97706',
                fontWeight: 600,
                backgroundColor: isDarkMode ? '#2D220F' : '#FEF3C7',
                padding: '1px 6px',
                borderRadius: '99px',
              }}>
                3
              </span>
            </div>
          </div>

          {/* Categories Section */}
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            color: colors.sectionLabel,
            textTransform: 'uppercase',
            letterSpacing: '0.7px',
            paddingLeft: '4px',
            marginBottom: '10px',
          }}>
            Categories
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '4px' }}>
            {integrationCategories.map(cat => {
              const isChecked = cat.id === 'all' 
                ? selectedCategories.length === integrationCategories.length - 1
                : selectedCategories.includes(cat.id);
              
              return (
                <div
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '6px 0',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{
                    width: '15px',
                    height: '15px',
                    borderRadius: '4px',
                    border: isChecked ? 'none' : (isDarkMode ? '1px solid #475569' : '1px solid #CBD5E1'),
                    backgroundColor: isChecked ? '#6366F1' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    flexShrink: 0,
                    transition: 'all 0.1s ease',
                  }}>
                    {isChecked && <Check size={10} strokeWidth={4} />}
                  </div>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: isDarkMode ? '#94A3B8' : '#4B5563',
                    userSelect: 'none',
                  }}>
                    {cat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

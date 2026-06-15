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
  ChevronDown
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
  activeNav: 'inbox' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null;
  setActiveNav: (nav: 'inbox' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null) => void;
  integrationApps?: IntegrationApp[];
  selectedCategories: string[];
  setSelectedCategories: React.Dispatch<React.SetStateAction<string[]>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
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

  // Light mode palette
  const lm = {
    col1Bg: '#FFFFFF',
    col2Bg: '#F8FAFC',
    border: '#E8EAED',
    innerBorder: '#E8EAED',
    switcherBg: '#F1F3F5',
    switcherBorder: '#E8EAED',
    activeBg: '#EEF2FF',
    activeIcon: '#4F46E5',
    activeText: '#3730A3',
    inactiveIcon: '#9CA3AF',
    inactiveText: '#6B7280',
    headingText: '#111827',
    labelText: '#374151',
    sectionLabel: '#9CA3AF',
    searchBg: '#F1F3F5',
    searchBorder: '#E8EAED',
    dmBg: '#FFFFFF',
    dmBorder: '#E8EAED',
    dmHoverBg: '#F8FAFC',
    countBg: '#F1F3F5',
    countText: '#6B7280',
    upgradeBg: 'linear-gradient(135deg, #312E81 0%, #4338CA 100%)',
    upgradeBtn: '#4F46E5',
  };

  const navItems = [
    { id: 'inbox', label: 'Inbox', icon: Inbox },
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
    { id: 'awaiting', label: 'Awaiting', icon: Clock, count: 5 },
    { id: 'snoozed', label: 'Snoozed', icon: Bell, count: 2 },
    { id: 'sla', label: 'Overdue SLA', icon: AlertCircle, count: 2 },
    { id: 'resolved', label: 'Resolved', icon: Check, count: 12 },
  ] as const;

  const channels = [
    { label: 'Email', icon: Mail, count: 6, color: '#EA4335' },
    { label: 'Chat', icon: MessageSquare, isDot: true, color: '#10B981' },
    { label: 'WhatsApp', icon: Phone, count: null, color: '#25D366' },
    { label: 'Slack', icon: MessageSquare, count: 16, color: '#4A154B' },
    { label: 'Shopify', icon: ShoppingBag, count: 4, color: '#95BF47' },
    { label: 'Stripe', icon: CreditCard, count: 2, color: '#635BFF' },
  ];

  const directMessages = [
    { name: 'Sarah Mitchell', text: 'I was charged twice for my monthly subscription...', tag: 'AI gen', tagColor: '#EEF2FF', tagTextColor: '#4338CA', time: '2m ago' },
    { name: 'David Chen', text: 'Can you help me upgrade my plan to Enterprise?', tag: 'AI drafted', tagColor: '#EEF2FF', tagTextColor: '#4338CA', time: '8m ago' },
    { name: 'Emma Wilson', text: 'The API integration is failing on our end...', tag: 'Escalated', tagColor: '#FEF2F2', tagTextColor: '#DC2626', time: '15m ago' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        backgroundColor: isDarkMode ? '#0F172A' : lm.col1Bg,
        borderRight: isDarkMode ? '1px solid #1E293B' : `1px solid ${lm.border}`,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* COLUMN 1: LEFT NAVIGATION PANEL */}
      <div
        style={{
          width: isMobile ? '60px' : '200px',
          borderRight: (activeNav === 'inbox' || activeNav === 'integrations') ? (isDarkMode ? '1px solid #1E293B' : `1px solid ${lm.innerBorder}`) : 'none',
          display: 'flex',
          flexDirection: 'column',
          padding: isMobile ? '16px 6px 20px' : '20px 12px 20px',
          justifyContent: 'flex-start',
          backgroundColor: isDarkMode ? '#0F172A' : lm.col1Bg,
          transition: 'width 0.2s ease, padding 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Workspace Switcher */}
          <div
            style={{
              padding: isMobile ? '8px 0' : '7px 10px',
              borderRadius: '8px',
              backgroundColor: isDarkMode ? '#1E293B' : lm.switcherBg,
              border: isDarkMode ? '1px solid #334155' : `1px solid ${lm.switcherBorder}`,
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
                <span style={{ fontSize: '12px', fontWeight: 600, color: isDarkMode ? '#F8FAFC' : '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '90px' }}>
                  Agento Works...
                </span>
              )}
            </div>
            {!isMobile && <ChevronDown size={11} style={{ color: isDarkMode ? '#64748B' : '#9CA3AF', flexShrink: 0 }} />}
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
                    backgroundColor: isActive
                      ? (isDarkMode ? 'rgba(99, 102, 241, 0.15)' : '#EEF2FF')
                      : (isDarkMode ? 'rgba(99, 102, 241, 0.05)' : '#F5F7FF'),
                    border: isActive
                      ? (isDarkMode ? '1px solid #818CF8' : '1px solid #C7D2FE')
                      : (isDarkMode ? '1px solid rgba(129, 140, 248, 0.2)' : '1px solid #E0E7FF'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isMobile ? 'center' : 'flex-start',
                    gap: isMobile ? '0' : '12px',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    boxShadow: isActive ? (isDarkMode ? 'none' : '0 2px 4px rgba(79, 70, 229, 0.05)') : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(99, 102, 241, 0.12)' : '#EBF0FF';
                      e.currentTarget.style.borderColor = isDarkMode ? '#818CF8' : '#C7D2FE';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(99, 102, 241, 0.05)' : '#F5F7FF';
                      e.currentTarget.style.borderColor = isDarkMode ? 'rgba(129, 140, 248, 0.2)' : '#E0E7FF';
                    }
                  }}
                >
                  <IconComp
                    size={20}
                    style={{
                      color: isActive
                        ? (isDarkMode ? '#818CF8' : '#4F46E5')
                        : (isDarkMode ? '#A5B4FC' : '#6366F1'),
                      transition: 'color 0.15s ease',
                    }}
                  />
                  {!isMobile && (
                    <span style={{
                      fontSize: '16px',
                      fontWeight: 600,
                      color: isActive
                        ? (isDarkMode ? '#E2E8F0' : '#3730A3')
                        : (isDarkMode ? '#A5B4FC' : '#4F46E5'),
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
                color: isDarkMode ? '#475569' : lm.sectionLabel,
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
                    backgroundColor: isActive
                      ? (isDarkMode ? '#1E293B' : lm.activeBg)
                      : 'transparent',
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
                    style={{ color: isActive ? (isDarkMode ? '#818CF8' : lm.activeIcon) : (isDarkMode ? '#64748B' : lm.inactiveIcon) }}
                  />
                  {!isMobile && (
                    <span style={{
                      fontSize: '14px',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? (isDarkMode ? '#E2E8F0' : lm.activeText) : (isDarkMode ? '#94A3B8' : lm.inactiveText),
                    }}>
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* COLUMN 2: SUB-LIST PANEL */}
      {activeNav === 'inbox' && (
        <div
          style={{
            width: isMobile ? '220px' : '240px',
            backgroundColor: isDarkMode ? '#0D1526' : lm.col2Bg,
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
          <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: isDarkMode ? '#475569' : '#9CA3AF' }} />
          <input
            type="text"
            placeholder="Search here"
            style={{
              width: '100%',
              height: '38px',
              borderRadius: '8px',
              border: isDarkMode ? '1px solid #1E293B' : `1px solid ${lm.searchBorder}`,
              backgroundColor: isDarkMode ? '#1A2234' : lm.searchBg,
              paddingLeft: '32px',
              fontSize: '13px',
              outline: 'none',
              color: isDarkMode ? '#CBD5E1' : '#374151',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Inbox Heading with plus */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', padding: '0 4px' }}>
          <span style={{ fontSize: '14px', fontWeight: 700, color: isDarkMode ? '#F1F5F9' : lm.headingText }}>Inbox</span>
          <Plus size={16} style={{ color: isDarkMode ? '#475569' : '#9CA3AF', cursor: 'pointer' }} />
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
                  backgroundColor: isActive ? (isDarkMode ? '#1E293B' : '#EEF2FF') : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'background 0.1s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <IconComp size={14} style={{ color: isActive ? (isDarkMode ? '#818CF8' : '#4F46E5') : (isDarkMode ? '#475569' : '#9CA3AF') }} />
                  <span style={{
                    fontSize: '13px',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? (isDarkMode ? '#E2E8F0' : '#3730A3') : (isDarkMode ? '#94A3B8' : lm.labelText),
                  }}>{cat.label}</span>
                </div>
                {cat.count !== null && (
                  <span style={{
                    fontSize: '10px',
                    color: isDarkMode ? '#475569' : '#9CA3AF',
                    fontWeight: 600,
                    backgroundColor: isDarkMode ? '#0F172A' : lm.countBg,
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
          color: isDarkMode ? '#334155' : lm.sectionLabel,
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
            return (
              <div
                key={idx}
                style={{
                  height: '36px',
                  padding: '0 10px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'background 0.1s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = isDarkMode ? '#1E293B' : '#F1F5F9'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <IconComp size={14} style={{ color: chan.color }} />
                  <span style={{ fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#94A3B8' : lm.labelText }}>{chan.label}</span>
                </div>
                {chan.count && (
                  <span style={{
                    fontSize: '10px',
                    color: isDarkMode ? '#475569' : '#9CA3AF',
                    fontWeight: 600,
                    backgroundColor: isDarkMode ? '#1E293B' : lm.countBg,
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
        <div style={{
          fontSize: '11px',
          fontWeight: 700,
          color: isDarkMode ? '#334155' : lm.sectionLabel,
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
                backgroundColor: isDarkMode ? '#111827' : lm.dmBg,
                border: isDarkMode ? '1px solid #1E293B' : `1px solid ${lm.dmBorder}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                cursor: 'pointer',
                transition: 'all 0.12s ease',
                boxShadow: isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = isDarkMode ? '#1E293B' : lm.dmHoverBg;
                e.currentTarget.style.boxShadow = isDarkMode ? 'none' : '0 2px 8px rgba(0,0,0,0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = isDarkMode ? '#111827' : lm.dmBg;
                e.currentTarget.style.boxShadow = isDarkMode ? 'none' : '0 1px 3px rgba(0,0,0,0.04)';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: isDarkMode ? '#F1F5F9' : lm.headingText }}>{dm.name}</span>
                <span style={{ fontSize: '10px', color: isDarkMode ? '#475569' : '#9CA3AF' }}>{dm.time}</span>
              </div>
              <p style={{ fontSize: '12px', color: isDarkMode ? '#64748B' : '#6B7280', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: '1.5' }}>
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
      </div>
      )}

      {activeNav === 'integrations' && (
        <div
          style={{
            width: isMobile ? '220px' : '240px',
            backgroundColor: isDarkMode ? '#0D1526' : lm.col2Bg,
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
            <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: isDarkMode ? '#475569' : '#9CA3AF' }} />
            <input
              type="text"
              placeholder="Search here"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: '38px',
                borderRadius: '8px',
                border: isDarkMode ? '1px solid #1E293B' : `1px solid ${lm.searchBorder}`,
                backgroundColor: isDarkMode ? '#1A2234' : lm.searchBg,
                paddingLeft: '32px',
                fontSize: '13px',
                outline: 'none',
                color: isDarkMode ? '#CBD5E1' : '#374151',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Overview Section */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', padding: '0 4px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: isDarkMode ? '#F1F5F9' : lm.headingText }}>Overview</span>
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
                <span style={{ fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#94A3B8' : lm.labelText }}>Connected</span>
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
                <span style={{ fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#94A3B8' : lm.labelText }}>Error</span>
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
                <span style={{ fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#94A3B8' : lm.labelText }}>Recommended</span>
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
            color: isDarkMode ? '#475569' : lm.sectionLabel,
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

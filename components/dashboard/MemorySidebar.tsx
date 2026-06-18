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
import IconRail, { ICON_RAIL_WIDTH } from './IconRail';
import Sidebar, { SIDEBAR_PANEL_WIDTH, SIDEBAR_PANEL_WIDTH_MOBILE } from './Sidebar';
import EmailWorkspaceDropdown from './EmailWorkspaceDropdown';

export const SUB_PANEL_WIDTH = 240;
export const SUB_PANEL_WIDTH_MOBILE = 220;

export function getMemorySidebarWidth(
  activeNav: ActiveNav,
  isMobile: boolean,
): number {
  const hasSubPanel = activeNav === 'inbox' || activeNav === 'integrations';
  const sidebarW = isMobile ? SIDEBAR_PANEL_WIDTH_MOBILE : SIDEBAR_PANEL_WIDTH;
  const subW = isMobile ? SUB_PANEL_WIDTH_MOBILE : SUB_PANEL_WIDTH;
  return ICON_RAIL_WIDTH + sidebarW + (hasSubPanel ? subW : 0);
}

type ActiveNav = 'inbox' | 'calendar' | 'zoom' | 'daily-brief' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null;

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
  activeNav: ActiveNav;
  setActiveNav: (nav: ActiveNav) => void;
  integrationApps?: IntegrationApp[];
  selectedCategories: string[];
  setSelectedCategories: React.Dispatch<React.SetStateAction<string[]>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeChannel?: string | null;
  setActiveChannel?: (channel: string | null) => void;
  activeWorkspace: string;
  onSelectWorkspace: (workspace: string) => void;
  isEmailExpanded: boolean;
  onToggleEmailExpand: () => void;
  onLogout?: () => void;
  userName?: string;
  userInitials?: string;
  inboxUnreadCount?: number;
  draftsCount?: number;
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
  activeWorkspace,
  onSelectWorkspace,
  isEmailExpanded,
  onToggleEmailExpand,
  onLogout,
  userName = 'User',
  userInitials = 'U',
  inboxUnreadCount = 0,
  draftsCount = 0,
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
      setSelectedCategories(integrationCategories.filter(c => c.id !== 'all').map(c => c.id));
    } else {
      setSelectedCategories([id]);
    }
  };

  // Dynamic theme palette (Greyish dark mode and warm beige light mode)
  const colors = isDarkMode ? {
    col1Bg: '#0D0D0D',        // Dark modern SaaS appearance
    col2Bg: '#141517',        // Darker grey for subpanel
    border: '#2A2B2E',
    innerBorder: '#252629',
    switcherBg: '#252629',
    switcherBorder: '#2A2B2E',
    activeBg: 'rgba(16, 185, 129, 0.15)',
    activeIcon: '#34D399',
    activeText: '#A7F3D0',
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
    upgradeBtn: '#10B981',
  } : {
    col1Bg: '#F7F5F0',        // Soft eye-friendly beige
    col2Bg: '#EFECE6',        // Darker beige for subpanel
    border: '#DDD9D0',
    innerBorder: '#E5E1D8',
    switcherBg: '#EAE5DB',
    switcherBorder: '#DFDAD0',
    activeBg: 'rgba(62, 83, 70, 0.12)',
    activeIcon: '#3E5346',
    activeText: '#212E26',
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
    upgradeBtn: '#3E5346',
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
      {/* COLUMN 0: Icon-only primary nav rail */}
      <IconRail
        isDarkMode={isDarkMode}
        activeNav={activeNav}
        activeChannel={activeChannel}
        setActiveNav={setActiveNav}
        setActiveChannel={setActiveChannel}
        onToggleTheme={onToggleTheme}
        onLogout={onLogout}
        userName={userName}
        userInitials={userInitials}
      />

      {/* COLUMN 1: Manage + footer */}
      <div
        style={{
          width: isMobile ? SIDEBAR_PANEL_WIDTH_MOBILE : SIDEBAR_PANEL_WIDTH,
          borderRight: (activeNav === 'inbox' || activeNav === 'integrations') ? `1px solid ${colors.innerBorder}` : 'none',
          display: 'flex',
          flexDirection: 'column',
          padding: isMobile ? '16px 6px 20px' : '20px 12px 20px',
          backgroundColor: colors.col1Bg,
          transition: 'width 0.2s ease, padding 0.2s ease',
          flexShrink: 0,
          minHeight: 0,
        }}
      >
        <Sidebar
          isMobile={isMobile}
          isDarkMode={isDarkMode}
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          colors={colors}
        />
      </div>

      {/* COLUMN 2: SUB-LIST PANEL */}
      {activeNav === 'inbox' && (
        <div
          style={{
            width: isMobile ? SUB_PANEL_WIDTH_MOBILE : SUB_PANEL_WIDTH,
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

          <EmailWorkspaceDropdown
            isExpanded={isEmailExpanded}
            onToggleExpand={onToggleEmailExpand}
            activeWorkspace={activeWorkspace}
            onSelectWorkspace={onSelectWorkspace}
            isMobile={isMobile}
            isDarkMode={isDarkMode}
            inboxUnreadCount={inboxUnreadCount}
            draftsCount={draftsCount}
          />
        </div>
      )}

      {activeNav === 'integrations' && (
        <div
          style={{
            width: isMobile ? SUB_PANEL_WIDTH_MOBILE : SUB_PANEL_WIDTH,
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
                <Check size={14} style={{ color: isDarkMode ? '#34D399' : '#3E5346' }} />
                <span style={{ fontSize: '13px', fontWeight: 500, color: colors.labelText }}>Connected</span>
              </div>
              <span style={{
                fontSize: '10px',
                color: isDarkMode ? '#34D399' : '#3E5346',
                fontWeight: 600,
                backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : 'rgba(62, 83, 70, 0.12)',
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
                : selectedCategories.length === 1 && selectedCategories[0] === cat.id;
              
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
                    backgroundColor: isChecked ? (isDarkMode ? '#10B981' : '#3E5346') : 'transparent',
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

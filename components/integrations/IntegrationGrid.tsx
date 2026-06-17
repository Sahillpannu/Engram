'use client';

import React, { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import IntegrationCard, { IntegrationApp } from './IntegrationCard';

interface IntegrationGridProps {
  apps: IntegrationApp[];
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  isDarkMode: boolean;
  isMobile?: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategories: string[];
  userName?: string;
  userInitials?: string;
}

const getSidebarCategory = (app: IntegrationApp): string => {
  const cats = [
    app.category,
    ...(app.categories || [])
  ];
  for (const category of cats) {
    const cat = category.toLowerCase();
    if (cat.includes('communication') || cat.includes('meeting') || cat.includes('calendar') || cat.includes('social')) return 'msg';
    if (cat.includes('payment') || cat.includes('stripe') || cat.includes('razorpay')) return 'ecommerce';
    if (cat.includes('crm') || cat.includes('form') || cat.includes('hubspot') || cat.includes('intercom') || cat.includes('zendesk') || cat.includes('typeform') || cat.includes('tally') || cat.includes('sales')) return 'crm';
    if (cat.includes('project') || cat.includes('linear') || cat.includes('jira') || cat.includes('todoist') || cat.includes('github') || cat.includes('developer') || cat.includes('engineering')) return 'project';
    if (cat.includes('ai') || cat.includes('search') || cat.includes('crawl')) return 'ai';
    if (cat.includes('analytics') || cat.includes('grafana') || cat.includes('pagerduty') || cat.includes('posthog') || cat.includes('amplitude')) return 'analytics';
    if (cat.includes('document') || cat.includes('notion') || cat.includes('drive') || cat.includes('onedrive') || cat.includes('airtable')) return 'collab';
  }
  return '';
};


const gridContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

export default function IntegrationGrid({
  apps,
  onConnect,
  onDisconnect,
  onToggleFavorite,
  isDarkMode,
  isMobile = false,
  searchQuery,
  setSearchQuery,
  selectedCategories,
  userName = 'User',
  userInitials = 'U',
}: IntegrationGridProps) {
  const [displayCount, setDisplayCount] = useState(12);
  const [searchFocused, setSearchFocused] = useState(false);

  const filteredApps = useMemo(() => {
    return apps.filter((app) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.keywords && app.keywords.some(kw => kw.toLowerCase().includes(searchQuery.toLowerCase())));

      const sidebarCat = getSidebarCategory(app);
      const matchesSidebar = selectedCategories.length === 0 || selectedCategories.includes(sidebarCat);

      return matchesSearch && matchesSidebar;
    });
  }, [apps, searchQuery, selectedCategories]);

  const sortedApps = useMemo(() => {
    return [...filteredApps].sort((a, b) => {
      const aFav = a.isFavorite ? 1 : 0;
      const bFav = b.isFavorite ? 1 : 0;
      if (aFav !== bFav) return bFav - aFav;

      const aConn = a.status === 'connected' ? 1 : 0;
      const bConn = b.status === 'connected' ? 1 : 0;
      if (aConn !== bConn) return bConn - aConn;

      if (a.status === 'connected' && b.status === 'connected') {
        const aTime = a.connectedAt ? a.connectedAt.getTime() : 0;
        const bTime = b.connectedAt ? b.connectedAt.getTime() : 0;
        if (aTime !== bTime) return bTime - aTime;
      }

      const aRec = a.recommended ? 1 : 0;
      const bRec = b.recommended ? 1 : 0;
      if (aRec !== bRec) return bRec - aRec;

      return a.name.localeCompare(b.name);
    });
  }, [filteredApps]);

  const visibleApps = useMemo(() => sortedApps.slice(0, displayCount), [sortedApps, displayCount]);

  const connectedCount = apps.filter(a => a.status === 'connected').length;

  const colors = isDarkMode ? {
    bg: '#141517',            // Darker grey background
    headerBg: '#1A1B1E',      // Soft dark grey header
    border: '#2A2B2E',
    innerBorder: '#252629',
    cardBg: '#202124',
    text: '#E2E8F0',
    titleText: '#F8FAFC',
    subtitleText: '#94A3B8',
    searchBg: '#202124',
    searchBorder: '#2A2B2E',
    searchFocusBorder: '#6366F1',
    badgeBg: '#252629',
    badgeText: '#60A5FA',
    profileText: '#94A3B8',
  } : {
    bg: '#EFECE6',            // Warm light beige background
    headerBg: '#F7F5F0',      // Soft beige header/nav panel background
    border: '#DFDAD0',        // Warm border
    innerBorder: '#EAE5DB',
    cardBg: '#FFFFFF',
    text: '#2D2B26',
    titleText: '#2D2B26',
    subtitleText: '#615E56',
    searchBg: '#FFFFFF',
    searchBorder: '#DFDAD0',
    searchFocusBorder: '#635BFF',
    badgeBg: '#EAE5DB',
    badgeText: '#3B82F6',
    profileText: '#6B7280',
  };

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: colors.bg,
      }}
    >
      {/* ── Top Navigation Bar (Linear-style) ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          height: '52px',
          borderBottom: `1px solid ${colors.border}`,
          backgroundColor: colors.headerBg,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <h1
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: colors.titleText,
              margin: 0,
              letterSpacing: '-0.01em',
            }}
          >
            Integrations
          </h1>
          {connectedCount > 0 && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '99px',
                backgroundColor: colors.badgeBg,
                color: colors.badgeText,
              }}
            >
              {connectedCount} connected
            </span>
          )}
        </div>

        {/* Profile pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
          <div
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              fontWeight: 700,
              color: 'white',
            }}
          >
            {userInitials.charAt(0)}
          </div>
          {!isMobile && (
            <span style={{ fontSize: '12px', fontWeight: 500, color: colors.profileText }}>
              {userName.split(' ')[0]}{userName.split(' ')[1] ? ' ' + userName.split(' ')[1].charAt(0) + '.' : ''}
            </span>
          )}
        </div>
      </div>

      {/* ── Scrollable Content ── */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: isMobile ? '20px 16px' : '28px 28px',
        }}
        className="custom-scrollbar"
      >
        {/* Page Hero */}
        <div style={{ marginBottom: '24px' }}>
          <h2
            style={{
              fontSize: isMobile ? '20px' : '22px',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: colors.titleText,
              margin: 0,
              marginBottom: '6px',
            }}
          >
            Connect your workspace
          </h2>
          <p
            style={{
              fontSize: '13px',
              color: colors.subtitleText,
              margin: 0,
              fontWeight: 400,
            }}
          >
            {sortedApps.length} integrations available · {connectedCount} connected
          </p>
        </div>

        {/* ── Search Bar ── */}
        <div
          style={{
            position: 'relative',
            marginBottom: '28px',
            maxWidth: '420px',
          }}
        >
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: searchFocused
                ? colors.searchFocusBorder
                : colors.subtitleText,
              transition: 'color 0.15s',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            placeholder="Search integrations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={{
              width: '100%',
              height: '38px',
              paddingLeft: '36px',
              paddingRight: searchQuery ? '36px' : '14px',
              fontSize: '13px',
              fontWeight: 400,
              color: colors.text,
              backgroundColor: colors.searchBg,
              border: `1px solid ${searchFocused ? colors.searchFocusBorder : colors.searchBorder}`,
              borderRadius: '10px',
              outline: 'none',
              transition: 'border-color 0.15s, box-shadow 0.15s',
              boxShadow: searchFocused
                ? `0 0 0 3px ${isDarkMode ? 'rgba(99,102,241,0.15)' : 'rgba(99,91,255,0.1)'}`
                : 'none',
              boxSizing: 'border-box',
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '18px',
                height: '18px',
                borderRadius: '4px',
                backgroundColor: colors.badgeBg,
                border: 'none',
                cursor: 'pointer',
                color: colors.subtitleText,
              }}
            >
              <X size={10} />
            </button>
          )}
        </div>

        {/* ── Integration Grid ── */}
        {sortedApps.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '80px 0',
              gap: '12px',
            }}
          >
            <Search size={32} style={{ color: colors.border }} />
            <p style={{ fontSize: '14px', fontWeight: 500, color: colors.subtitleText, margin: 0 }}>
              No integrations match your search
            </p>
            <button
              onClick={() => setSearchQuery('')}
              style={{
                fontSize: '12px',
                fontWeight: 500,
                color: colors.badgeText,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px 8px',
              }}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div>
            <motion.div
              variants={gridContainerVariants}
              initial="hidden"
              animate="show"
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile
                  ? '1fr'
                  : 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: '12px',
              }}
            >
              <AnimatePresence mode="popLayout">
                {visibleApps.map((app) => (
                  <IntegrationCard
                    key={app.id}
                    app={app}
                    onConnect={onConnect}
                    onDisconnect={onDisconnect}
                    onToggleFavorite={onToggleFavorite}
                    isDarkMode={isDarkMode}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {sortedApps.length > displayCount && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '28px', paddingBottom: '16px' }}>
                <button
                  onClick={() => setDisplayCount((prev) => prev + 12)}
                  style={{
                    padding: '8px 20px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '99px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.cardBg,
                    color: colors.subtitleText,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    letterSpacing: '0.01em',
                  }}
                  onMouseEnter={(e) => {
                    const btn = e.currentTarget as HTMLButtonElement;
                    btn.style.backgroundColor = colors.badgeBg;
                    btn.style.color = colors.titleText;
                  }}
                  onMouseLeave={(e) => {
                    const btn = e.currentTarget as HTMLButtonElement;
                    btn.style.backgroundColor = colors.cardBg;
                    btn.style.color = colors.subtitleText;
                  }}
                >
                  Show {Math.min(12, sortedApps.length - displayCount)} more
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

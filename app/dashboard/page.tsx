'use client';
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import Sidebar from '@/components/dashboard/Sidebar';
import { Connector } from '@/components/dashboard/types';
import EmailWorkspaceDropdown from '@/components/dashboard/EmailWorkspaceDropdown';
import { isEmailUnread } from '@/components/dashboard/sidebarStyles';
import { Search, Check, AlertCircle, Sparkles } from 'lucide-react';
import CenterWorkspace, { CalendarEvent } from '@/components/dashboard/CenterWorkspace';
import ChatWindow, { ChatMessage } from '@/components/dashboard/ChatWindow';
import PromptInput from '@/components/dashboard/PromptInput';
import EditEmailDraftModal from '@/components/dashboard/EditEmailDraftModal';
import CommandPalette, { useCommandPaletteToggle, defaultCommandIcons, type CommandAction } from '@/components/dashboard/CommandPalette';
import ErrorBoundary from '@/components/dashboard/ErrorBoundary';
import { useDashboardUrlState } from '@/hooks/useDashboardUrlState';
import type { AgentAction, EmailDraftAction } from '@/lib/agent-actions';
import { Memory } from '@/components/dashboard/MemoryCard';
import { ActivityItem } from '@/components/dashboard/BrainActivity';
import IntegrationGrid from '@/components/integrations/IntegrationGrid';
import { IntegrationApp } from '@/components/integrations/IntegrationCard';
import { INTEGRATIONS_REGISTRY } from '@/lib/integrations/registry';
import { useDashboard } from './layout';

type ActiveNav = 'inbox' | 'calendar' | 'zoom' | 'daily-brief' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null;
type DashboardEmail = {
  id?: string;
  from: string;
  to?: string;
  cc?: string;
  subject?: string;
  snippet?: string;
  body?: string;
  textBody?: string;
  htmlBody?: string;
  attachments?: Array<{
    filename: string;
    mimeType: string;
    attachmentId: string;
    size: number;
    contentId?: string;
    inline?: boolean;
  }>;
  date: string;
  labelIds?: string[];
  threadId?: string;
  [key: string]: unknown;
};

const ONBOARDING_CONNECTED_INTEGRATIONS = new Set(['gmail', 'google_calendar']);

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

const AGENT_URL = process.env.NEXT_PUBLIC_AGENT_URL || 'http://localhost:8000';

const connectedNow = () => new Date();

// ─── Initial Mock Connectors ─────────────────
const initialConnectors: Connector[] = [
  {
    id: 'conn-gmail',
    name: 'Gmail',
    icon: 'gmail',
    status: 'connected',
    progress: 100,
    details: 'Connect to sync emails',
    syncTime: 'Synced',
    capabilities: ['Index emails', 'Extract contacts', 'Map relationships']
  },
  {
    id: 'conn-calendar',
    name: 'Google Calendar',
    icon: 'calendar',
    status: 'connected',
    progress: 100,
    details: 'Connect to sync calendar events',
    syncTime: 'Synced',
    capabilities: ['Index meetings', 'Map context timeline']
  },
  {
    id: 'conn-zoom',
    name: 'Zoom / Meet',
    icon: 'zoom',
    status: 'disconnected',
    progress: 0,
    details: 'Connect to sync meeting transcripts',
    syncTime: 'Never',
    capabilities: ['Capture transcripts', 'Extract action items', 'Remember decisions']
  },
  {
    id: 'conn-notion',
    name: 'Notion',
    icon: 'notion',
    status: 'disconnected',
    progress: 0,
    details: 'Connect to index workspace pages',
    syncTime: 'Never',
    capabilities: ['Parse databases', 'Import research papers', 'Index roadmaps']
  },
  {
    id: 'conn-drive',
    name: 'Google Drive',
    icon: 'drive',
    status: 'disconnected',
    progress: 0,
    details: 'Connect to index drive files',
    syncTime: 'Never',
    capabilities: ['Understand PDFs', 'Read slides', 'Index text docs']
  },
  {
    id: 'conn-slack',
    name: 'Slack / Discord',
    icon: 'slack',
    status: 'disconnected',
    progress: 0,
    details: 'Connect to sync conversations',
    syncTime: 'Never',
    capabilities: ['Index channels', 'Map organizational knowledge']
  }
];

// ─── Integration Apps — derived from the centralized registry ────────────
// comingSoon is automatically set for entries whose corsairPluginId is null.
const initialIntegrationApps: IntegrationApp[] = INTEGRATIONS_REGISTRY.map((reg) => ({
  id: reg.id,
  name: reg.name,
  icon: reg.icon,
  category: reg.category,
  categories: reg.categories,
  description: reg.description,
  status: ONBOARDING_CONNECTED_INTEGRATIONS.has(reg.id) ? 'connected' as const : 'not_connected' as const,
  lastSynced: ONBOARDING_CONNECTED_INTEGRATIONS.has(reg.id) ? connectedNow() : undefined,
  connectedAt: ONBOARDING_CONNECTED_INTEGRATIONS.has(reg.id) ? connectedNow() : undefined,
  isFavorite: reg.isFavorite,
  popularity: reg.popularity,
  keywords: reg.keywords,
  recommended: reg.recommended,
  comingSoon: reg.corsairPluginId === null,
}));

// ─── Initial Mock Memories ───────────────────
const initialMemories: Memory[] = [];

// ─── Connector Updates Map ───────────────────
const connectorUpdatesMap: Record<string, { text: string; time: string; type: 'info' | 'success' | 'alert' }[] > = {
  'conn-gmail': [
    { text: '📬 Gmail: New email: "Revised subscription endpoints structure"', time: 'Just now', type: 'info' },
    { text: '📬 Gmail: 3 unread support tickets synchronized into agent memory bank', time: '5m ago', type: 'success' },
  ],
  'conn-calendar': [
    { text: '📅 Calendar: Meeting synced: "Weekly sync with Corsair dev team" in 15m', time: 'Just now', type: 'info' },
  ],
  'conn-zoom': [
    { text: '🎥 Zoom: Transcript parsed: "Pitch deck feedback" (7 action items extracted)', time: 'Just now', type: 'success' },
  ],
  'conn-notion': [
    { text: '📝 Notion: Page updated: "Funding Strategy v2"', time: '1m ago', type: 'info' },
  ],
  'conn-drive': [
    { text: '📁 Drive: Files indexed: "pricing_strategy_spreadsheet.xlsx"', time: '2m ago', type: 'success' },
  ],
  'conn-slack': [
    { text: '💬 Slack: Message in #engineering: "API keys refreshed"', time: 'Just now', type: 'alert' },
  ]
};

const getNameFromEmail = (email: string): string => {
  const prefix = email.split('@')[0];
  return prefix
    .split(/[\._-]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getInitials = (name: string): string => {
  if (!name) return 'SM';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const getTenantId = (name: string, email: string): string => {
  if (email) {
    const prefix = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, "-");
    if (prefix) return prefix;
  }
  if (name) {
    const firstWord = name.trim().split(/\s+/)[0].toLowerCase();
    if (firstWord) return firstWord;
  }
  return 'default';
};

const normalizeEmails = (input: unknown[]): DashboardEmail[] => {
  return input.map((email, idx) => {
    const item = (email ?? {}) as Record<string, unknown>;
    return {
      ...item,
      id: typeof item.id === 'string' ? item.id : `email-${idx}`,
      from: typeof item.from === 'string' && item.from.trim() ? item.from : 'Unknown Sender',
      date: typeof item.date === 'string' && item.date.trim() ? item.date : new Date().toISOString(),
      to: typeof item.to === 'string' ? item.to : undefined,
      cc: typeof item.cc === 'string' ? item.cc : undefined,
      subject: typeof item.subject === 'string' ? item.subject : undefined,
      snippet: typeof item.snippet === 'string' ? item.snippet : undefined,
      body: typeof item.body === 'string' ? item.body : undefined,
      textBody: typeof item.textBody === 'string' ? item.textBody : undefined,
      htmlBody: typeof item.htmlBody === 'string' ? item.htmlBody : undefined,
      attachments: Array.isArray(item.attachments)
        ? item.attachments.filter(
            (
              att
            ): att is {
              filename: string;
              mimeType: string;
              attachmentId: string;
              size: number;
              contentId?: string;
              inline?: boolean;
            } => Boolean(att && typeof att === "object")
          )
        : undefined,
      labelIds: Array.isArray(item.labelIds) ? (item.labelIds.filter((x): x is string => typeof x === 'string')) : undefined,
      threadId: typeof item.threadId === 'string' ? item.threadId : undefined,
    };
  });
};

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [panelWidth, setPanelWidth] = useState(350);
  const isResizing = React.useRef(false);

  const handleResize = React.useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    const newWidth = window.innerWidth - e.clientX;
    if (newWidth >= 280 && newWidth <= 700) {
      setPanelWidth(newWidth);
    }
  }, []);

  function stopResize() {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
  }

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);
  };

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleResize);
      document.removeEventListener('mouseup', stopResize);
    };
  }, [handleResize, stopResize]);

  const { isDarkMode, userName, userEmail, userInitials } = useDashboard();
  const [connectors, setConnectors] = useState<Connector[]>(initialConnectors);
  const [integrationApps, setIntegrationApps] = useState<IntegrationApp[]>(initialIntegrationApps);
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [editingDraft, setEditingDraft] = useState<{
    messageId: string;
    actionIndex: number;
    action: EmailDraftAction;
  } | null>(null);
  const [windowWidth, setWindowWidth] = useState(1200);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  useEffect(() => {
    const handleToggle = () => setIsSidebarOpen((prev) => !prev);
    window.addEventListener('toggle-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-sidebar', handleToggle);
  }, []);
  const [activeNav, setActiveNav] = useState<ActiveNav>('inbox');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'msg', 'ecommerce', 'crm', 'project', 'ai', 'analytics', 'collab'
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChannel, setActiveChannel] = useState<string | null>('email');
  const [activeWorkspace, setActiveWorkspace] = useState<string>('inbox');
  const [isEmailExpanded, setIsEmailExpanded] = useState<boolean>(true);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [selectedEmailIds, setSelectedEmailIds] = useState<string[]>([]);
  const [composeOpen, setComposeOpen] = useState(false);
  const [toolTrail, setToolTrail] = useState<Array<{ tool: string; summary?: string }>>([]);
  const { threadFromUrl, dateFromUrl, workspaceFromUrl, setUrlState } = useDashboardUrlState();
  const workspaceParam = searchParams.get('workspace');
  const forceCalendarSync = searchParams.get('sync') === '1';
  const isCalendarWorkspaceRequested = workspaceParam === 'calendar' || workspaceFromUrl === 'calendar';
  const isInboxWorkspaceRequested = workspaceParam === 'inbox' || workspaceFromUrl === 'inbox';

  useCommandPaletteToggle(() => setCommandPaletteOpen((o) => !o));

  const handleSelectWorkspace = (workspace: string) => {
    setActiveWorkspace(workspace);
    setUrlState({ workspace });
    if (workspace === 'calendar') {
      setActiveNav('calendar');
      setActiveChannel(null);
    } else {
      setActiveNav('inbox');
      setActiveChannel('email');
    }
  };

  useEffect(() => {
    const navParam = searchParams.get('nav');
    const allowedNavs: ActiveNav[] = [
      'inbox',
      'calendar',
      'zoom',
      'daily-brief',
      'teams',
      'integrations',
      'knowledge',
      'ai',
      'automations',
      'settings',
      null,
    ];

    const nextNav = (allowedNavs.includes(navParam as ActiveNav) ? (navParam as ActiveNav) : null);

    if (nextNav && activeNav !== nextNav) {
      setActiveNav(nextNav);
      if (nextNav !== 'inbox' && activeChannel !== null) {
        setActiveChannel(null);
      }
    }
  }, [searchParams, activeNav, activeChannel]);

  // Keep workspace URL intent and active navigation in sync on both
  // direct page loads (?workspace=calendar) and client-side transitions.
  useEffect(() => {
    if (isCalendarWorkspaceRequested) {
      if (activeNav !== 'calendar') setActiveNav('calendar');
      if (activeChannel !== null) setActiveChannel(null);
      if (activeWorkspace !== 'calendar') setActiveWorkspace('calendar');
      return;
    }
    if (isInboxWorkspaceRequested) {
      if (activeNav !== 'inbox') setActiveNav('inbox');
      if (activeChannel !== 'email') setActiveChannel('email');
      if (activeWorkspace === 'calendar') setActiveWorkspace('inbox');
    }
  }, [
    isCalendarWorkspaceRequested,
    isInboxWorkspaceRequested,
    activeNav,
    activeChannel,
    activeWorkspace,
  ]);

  useEffect(() => {
    if (workspaceFromUrl) setActiveWorkspace(workspaceFromUrl);
  }, [workspaceFromUrl]);

  useEffect(() => {
    if (activeNav === 'calendar') {
      setActiveWorkspace('calendar');
    } else if (activeNav === 'inbox' && activeChannel === 'email') {
      if (activeWorkspace === 'calendar') {
        setActiveWorkspace('inbox');
      }
    }
  }, [activeNav, activeChannel]);

  // Real Gmail integration states
  const [emails, setEmails] = useState<DashboardEmail[]>([]);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [gmailConnectUrl, setGmailConnectUrl] = useState<string | null>(null);
  const [activeCategoryTab, setActiveCategoryTab] = useState<'all' | 'promotions' | 'social' | 'updates'>('all');

  const fetchEmails = async (forceSync = false) => {
    if (!userEmail) return;
    setIsLoadingEmails(true);
    setEmailError(null);
    setGmailConnectUrl(null);
    try {
      const token = localStorage.getItem('token');
      const syncParam = forceSync ? '&sync=1' : '';
      if (activeWorkspace === 'drafts') {
        const draftsRes = await fetch(`/api/corsair/gmail/drafts?limit=20${syncParam}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!draftsRes.ok) {
          throw new Error(`Failed to fetch drafts: ${draftsRes.statusText}`);
        }
        const draftsData = await draftsRes.json();
        const normalizedDrafts = Array.isArray(draftsData.drafts) ? normalizeEmails(draftsData.drafts) : [];
        setEmails(normalizedDrafts);
        return;
      }

      const catParam = activeWorkspace === 'inbox' ? `&category=${activeCategoryTab}` : '';
      const folderParam =
        activeWorkspace === 'sent' || activeWorkspace === 'spam' || activeWorkspace === 'trash'
          ? `&folder=${activeWorkspace}`
          : '';
      const res = await fetch(`/api/corsair/gmail?limit=20${syncParam}${catParam}${folderParam}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          const data = await res.json();
          setGmailConnectUrl(data.connectUrl || null);
          throw new Error("Gmail not connected");
        }
        throw new Error(`Failed to fetch emails: ${res.statusText}`);
      }
      
      const data = await res.json();
      if (data.success) {
        const normalized = Array.isArray(data.emails) ? normalizeEmails(data.emails) : [];
        setEmails(normalized);
      } else {
        throw new Error(data.error || 'Failed to fetch emails');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load emails';
      console.error('[Dashboard] Error fetching emails:', err);
      setEmailError(msg);
      toast.error(msg, {
        action: { label: 'Retry', onClick: () => fetchEmails() },
      });
    } finally {
      setIsLoadingEmails(false);
    }
  };

  const archiveEmails = async (ids: string[]) => {
    if (!ids.length) return;
    const prev = emails;
    setEmails((e) => e.filter((em: { id?: string }) => !ids.includes(em.id || '')));
    setSelectedEmailIds([]);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/corsair/gmail/actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: ids.length > 1 ? 'bulk_archive' : 'archive', messageIds: ids }),
      });
      if (!res.ok) throw new Error('Archive failed');
      toast.success(ids.length > 1 ? `Archived ${ids.length} emails` : 'Email archived');
    } catch {
      setEmails(prev);
      toast.error('Failed to archive', {
        action: { label: 'Retry', onClick: () => archiveEmails(ids) },
      });
    }
  };

  const snoozeFocusedEmail = async (id: string) => {
    const prev = emails;
    setEmails((e) => e.filter((em: { id?: string }) => em.id !== id));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/corsair/gmail/actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'snooze', messageId: id, snoozeHours: 24 }),
      });
      if (!res.ok) throw new Error('Snooze failed');
      toast.success('Snoozed until tomorrow');
    } catch {
      setEmails(prev);
      toast.error('Failed to snooze', {
        action: { label: 'Retry', onClick: () => snoozeFocusedEmail(id) },
      });
    }
  };

  const handleToggleEmailSelect = (id: string, shiftKey?: boolean) => {
    setSelectedEmailIds((prev) => {
      if (shiftKey && prev.length > 0) {
        const allIds = emails.map((e: { id?: string }) => e.id || '').filter(Boolean);
        const start = allIds.indexOf(prev[prev.length - 1]);
        const end = allIds.indexOf(id);
        if (start >= 0 && end >= 0) {
          const [a, b] = start < end ? [start, end] : [end, start];
          return Array.from(new Set([...prev, ...allIds.slice(a, b + 1)]));
        }
      }
      return prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  useEffect(() => {
    if (activeNav === 'inbox' && activeChannel === 'email' && userEmail) {
      fetchEmails();
    }
  }, [activeWorkspace, activeCategoryTab, activeNav, activeChannel, userEmail, userName]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setActiveCategoryTab('all');
  }, [activeWorkspace, activeNav, activeChannel]);

  // Webhook-driven SSE — replaces setInterval polling
  useEffect(() => {
    if (!userEmail) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    let cancelled = false;

    const listen = async () => {
      while (!cancelled) {
        try {
          const res = await fetch('/api/sync/stream', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok || !res.body) {
            await new Promise((r) => setTimeout(r, 3000));
            continue;
          }
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          while (!cancelled) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            if (/emails_updated|sync_complete|webhook_received/.test(buffer)) {
              if (activeNav === 'inbox' && activeChannel === 'email') fetchEmails(true);
              if (activeNav === 'calendar') fetchCalendar();
              buffer = '';
            }
          }
        } catch {
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    };

    listen();
    return () => { cancelled = true; };
  }, [userEmail, activeNav, activeChannel]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real Calendar integration states
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [calendarConnectUrl, setCalendarConnectUrl] = useState<string | null>(null);

  async function fetchCalendar() {
    if (!userEmail) return;
    setIsLoadingCalendar(true);
    setCalendarError(null);
    setCalendarConnectUrl(null);
    try {
      const token = localStorage.getItem('token');
      const syncParam = forceCalendarSync ? '?sync=1' : '';
      const res = await fetch(`/api/corsair/calendar${syncParam}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch calendar: ${res.statusText}`);
      }

      const data = await res.json();
      if (data.success) {
        const events = Array.isArray(data.events) ? data.events : [];
        setCalendarEvents(events);
        // Soft "not connected" state — show empty calendar with a connect prompt
        if (data.notConnected) {
          setCalendarConnectUrl(data.connectUrl || null);
          setCalendarError('Calendar not connected — connect via Integrations to see events.');
        }
      } else {
        throw new Error(data.error || 'Failed to fetch calendar');
      }
    } catch (err: unknown) {
      console.error('[Dashboard] Error fetching calendar:', err);
      const message = err instanceof Error ? err.message : 'Failed to load calendar';
      setCalendarError(message);
    } finally {
      setIsLoadingCalendar(false);
    }
  }


  const saveCalendarEvent = async (eventData: {
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    attendees?: string[];
    location?: string;
  }) => {
    if (!userEmail) return;
    try {
      const tenantId = getTenantId(userName, userEmail);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/corsair/calendar', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: tenantId,
          ...eventData
        })
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create calendar event');
      }
      
      // Reload calendar events after saving
      await fetchCalendar();
      return { success: true };
    } catch (err: unknown) {
      console.error('[Dashboard] Error saving calendar event:', err);
      throw err;
    }
  };

  useEffect(() => {
    if (userEmail && (activeNav === 'calendar' || isCalendarWorkspaceRequested)) {
      fetchCalendar();
    }
  }, [activeNav, userEmail, isCalendarWorkspaceRequested]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('connected') === 'google') {
      const token = localStorage.getItem('token');
      if (token) {
        loadIntegrationStatuses(token);
      }
      window.history.replaceState({}, '', '/dashboard');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setWindowWidth(window.innerWidth);
      const handleResize = () => setWindowWidth(window.innerWidth);
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);



  useEffect(() => {
    const checkTokenAndProvision = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      // Ensure this user's Corsair tenant exists (fire-and-forget)
      fetch('/api/auth/provision-tenant', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      }).catch(() => {});

      // Load integration statuses
      loadIntegrationStatuses(token);
    };

    if (userEmail) {
      checkTokenAndProvision();
    }
  }, [router, userEmail]); // eslint-disable-line react-hooks/exhaustive-deps

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  
  // Right sidebar live activities
  const [activities, setActivities] = useState<ActivityItem[]>([
    { id: '1', text: '⚡ CORSAIR Connection Engine is online.', time: 'Just now', type: 'info' },
    { id: '2', text: '● Standing by for neural connector sync.', time: 'Just now', type: 'info' },
  ]);

  // Thinking state
  const [thinkingState, setThinkingState] = useState({
    isThinking: false,
    step: 0 as 0 | 1 | 2 | 3 | 4,
    progress: 0,
    query: ''
  });

  const activeMemory = memories.find(m => m.id === selectedMemoryId) || null;



  // Handle selected memory
  const handleSelectMemory = (memory: Memory) => {
    setSelectedMemoryId(memory.id);
    setMessages([
      {
        id: `user-${memory.id}`,
        sender: 'user',
        text: memory.content || `Explain context for ${memory.title}`
      },
      {
        id: `ai-${memory.id}`,
        sender: 'ai',
        text: memory.aiResponse || 'I have loaded this thought context.',
        connections: [
          { from: memory.title, to: 'Knowledge Base' }
        ]
      }
    ]);
  };

  // Reset workspace
  const handleNewThought = () => {
    setSelectedMemoryId(null);
    setMessages([]);
    setThinkingState({
      isThinking: false,
      step: 0,
      progress: 0,
      query: ''
    });
  };

  // Global Keyboard Shortcuts (Superhuman-style)
  useEffect(() => {
    let lastKey = '';
    let lastKeyTime = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is currently typing in an input/textarea/editable element
      const activeEl = document.activeElement;
      if (activeEl) {
        const tagName = activeEl.tagName.toLowerCase();
        if (
          tagName === 'input' || 
          tagName === 'textarea' || 
          activeEl.hasAttribute('contenteditable') ||
          (activeEl as HTMLElement).isContentEditable
        ) {
          // If user presses Escape while in the input, blur it
          if (e.key === 'Escape') {
            (activeEl as HTMLElement).blur();
          }
          return;
        }
      }

      // 1. Focus search prompt on "/"
      if (e.key === '/') {
        e.preventDefault();
        const chatInput = document.getElementById('chat-prompt-input');
        if (chatInput) {
          (chatInput as HTMLInputElement).focus();
        }
        return;
      }

      // 2. Compose on "c" — opens email draft when in inbox
      if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        if (activeNav === 'inbox' && activeChannel === 'email') {
          setComposeOpen(true);
        } else {
          handleNewThought();
          const chatInput = document.getElementById('chat-prompt-input');
          if (chatInput) (chatInput as HTMLInputElement).focus();
        }
        return;
      }

      // Archive selected or first visible email on "e"
      if (e.key.toLowerCase() === 'e' && activeNav === 'inbox') {
        e.preventDefault();
        const target = selectedEmailIds[0] || (emails[0] as { id?: string })?.id;
        if (target) archiveEmails([target]);
        return;
      }

      // Snooze on "s"
      if (e.key.toLowerCase() === 's' && activeNav === 'inbox') {
        e.preventDefault();
        const target = selectedEmailIds[0] || (emails[0] as { id?: string })?.id;
        if (target) snoozeFocusedEmail(target);
        return;
      }

      // 3. Clear selected thought/memory on "Escape" — also close overlays
      if (e.key === 'Escape') {
        e.preventDefault();
        if (commandPaletteOpen) {
          setCommandPaletteOpen(false);
          return;
        }
        if (composeOpen) {
          setComposeOpen(false);
          return;
        }
        handleNewThought();
        return;
      }

      // 4. Sequence "g" -> "i" to go to Inbox
      const now = Date.now();
      const key = e.key.toLowerCase();
      if (key === 'i' && lastKey === 'g' && now - lastKeyTime < 1500) {
        e.preventDefault();
        handleSelectWorkspace('inbox');
        return;
      }

      lastKey = key;
      lastKeyTime = now;
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleNewThought, handleSelectWorkspace, activeNav, activeChannel, selectedEmailIds, emails, archiveEmails, snoozeFocusedEmail, commandPaletteOpen, composeOpen]);

  // Connector sync simulation trigger
  const handleConnect = (id: string) => {
    const conn = connectors.find(c => c.id === id);
    if (!conn) return;

    // 1. Set status to connecting
    setConnectors(prev =>
      prev.map(c => (c.id === id ? { ...c, status: 'connecting', progress: 0 } : c))
    );

    // Add logging initiation
    const startLog: ActivityItem = {
      id: `log-start-${id}-${Date.now()}`,
      text: `⚡ CORSAIR: Initiating sync pipeline for ${conn.name}...`,
      time: 'Just now',
      type: 'info',
    };
    setActivities(prev => [startLog, ...prev.slice(0, 4)]);

    // 2. Incremental progress ticker
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 15) + 12;
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);

        // Update details based on connector type
        let details = '';
        let successText = '';
        if (id === 'conn-zoom') {
          details = 'transcripts processed (7 meetings)';
          successText = '🎥 Zoom: Sync complete — 7 meetings indexed';
        } else if (id === 'conn-drive') {
          details = '1,102 files indexed successfully';
          successText = '💾 Drive: Sync complete — 1,102 files indexed';
        } else {
          details = conn.details;
          successText = `⚡ ${conn.name}: Sync complete`;
        }

        // Set to connected
        setConnectors(prev =>
          prev.map(c =>
            c.id === id
              ? {
                  ...c,
                  status: 'connected',
                  progress: 100,
                  syncTime: 'Just now',
                  details,
                }
              : c
          )
        );

        // Generate specific updates for this service
        const serviceUpdates = connectorUpdatesMap[id] || [];
        const newUpdates: ActivityItem[] = serviceUpdates.map((up, index) => ({
          id: `update-${id}-${index}-${Date.now()}`,
          text: up.text,
          time: up.time,
          type: up.type
        }));

        // Append final logs & updates
        const completionLog: ActivityItem = {
          id: `log-done-${id}-${Date.now()}`,
          text: successText,
          time: 'Just now',
          type: 'success',
        };

        setActivities(prev => {
          // Remove the "Initiating" log of this connector, and remove default standby logs if we have active updates
          const filtered = prev.filter(item => 
            !item.text.includes(`Initiating sync pipeline for ${conn.name}`) && 
            item.id !== 'initial-2'
          );
          return [completionLog, ...newUpdates, ...filtered];
        });

      } else {
        setConnectors(prev =>
          prev.map(c => (c.id === id ? { ...c, progress: currentProgress } : c))
        );
      }
    }, 400);
  };

  const handleDisconnect = (id: string) => {
    const conn = connectors.find(c => c.id === id);
    if (!conn) return;

    // 1. Set status to disconnected
    setConnectors(prev =>
      prev.map(c => (c.id === id ? { ...c, status: 'disconnected', progress: 0, syncTime: 'Never' } : c))
    );

    // 2. Add log of disconnection
    const disconnectLog: ActivityItem = {
      id: `log-disconnect-${id}-${Date.now()}`,
      text: `🛑 CORSAIR: Disconnected agent from ${conn.name}`,
      time: 'Just now',
      type: 'info',
    };

    // Remove connector specific updates & notifications
    setActivities(prev => {
      const prefix = conn.name; // e.g. "Gmail", "Notion"
      const filtered = prev.filter(act => !act.text.includes(prefix));
      
      // If we filtered out all notifications and only initial engine log is left, we can add standby log back
      const remaining = [disconnectLog, ...filtered];
      if (remaining.length <= 1) {
        remaining.push({ id: 'initial-2', text: '● Standing by for neural connector sync.', time: 'Just now', type: 'info' });
      }
      return remaining;
    });
  };

  // Map app icon to connector id for KnowledgeGraph sync
  const mapAppToConnectorId = (appId: string): string | null => {
    switch (appId) {
      case 'gmail': return 'conn-gmail';
      case 'google_calendar': return 'conn-calendar';
      case 'zoom': return 'conn-zoom';
      case 'notion': return 'conn-notion';
      case 'google_drive': return 'conn-drive';
      case 'slack': return 'conn-slack';
      default: return null;
    }
  };

  /**
   * Fetch real connection status from Corsair for all integrations that have
   * a corsairPluginId.  Runs concurrently to minimise load time.
   */
  async function loadIntegrationStatuses(token: string) {
    const statusMap = new Map<string, { connected: boolean; lastSynced?: string }>();

    // Onboarding persists Gmail + Calendar via /api/integrations/status
    try {
      const onboardingRes = await fetch('/api/integrations/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (onboardingRes.ok) {
        const data = await onboardingRes.json() as { gmail?: boolean; googlecalendar?: boolean };
        const syncedAt = new Date().toISOString();
        if (data.gmail) {
          statusMap.set('gmail', { connected: true, lastSynced: syncedAt });
        }
        if (data.googlecalendar) {
          statusMap.set('google_calendar', { connected: true, lastSynced: syncedAt });
        }
      }
    } catch {
      // Keep onboarding defaults if this check fails
    }

    const checkable = INTEGRATIONS_REGISTRY.filter((r) => r.corsairPluginId !== null);

    const results = await Promise.allSettled(
      checkable.map(async (reg) => {
        try {
          const res = await fetch(`/api/integrations/${reg.id}/status`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) return { id: reg.id, connected: false };
          const data = await res.json() as { connected: boolean; lastSynced?: string };
          return { id: reg.id, connected: data.connected, lastSynced: data.lastSynced };
        } catch {
          return { id: reg.id, connected: false, lastSynced: undefined };
        }
      })
    );

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        const existing = statusMap.get(result.value.id);
        if (result.value.connected || !existing?.connected) {
          statusMap.set(result.value.id, {
            connected: result.value.connected,
            lastSynced: result.value.lastSynced,
          });
        }
      }
    });

    setIntegrationApps((prev) =>
      prev.map((app) => {
        const s = statusMap.get(app.id);
        const isOnboardingGoogle = ONBOARDING_CONNECTED_INTEGRATIONS.has(app.id);

        if (!s) {
          return app;
        }

        if (s.connected) {
          const syncedAt = s.lastSynced && !isNaN(new Date(s.lastSynced).getTime())
            ? new Date(s.lastSynced)
            : connectedNow();
          return {
            ...app,
            status: 'connected' as const,
            lastSynced: syncedAt,
            connectedAt: app.connectedAt ?? syncedAt,
          };
        }

        if (isOnboardingGoogle && app.status === 'connected') {
          return app;
        }

        return { ...app, status: 'not_connected' as const, lastSynced: undefined };
      })
    );

    // Mirror connector sidebar state for the apps that map to a connector.
    setConnectors((prev) =>
      prev.map((conn) => {
        const appId = Object.entries({
          gmail: 'conn-gmail',
          google_calendar: 'conn-calendar',
          zoom: 'conn-zoom',
          notion: 'conn-notion',
          google_drive: 'conn-drive',
          slack: 'conn-slack',
        }).find(([, cid]) => cid === conn.id)?.[0];

        if (!appId) return conn;
        const s = statusMap.get(appId);
        if (!s) {
          return conn;
        }

        if (s.connected) {
          return { ...conn, status: 'connected' as const, progress: 100, syncTime: 'Synced' };
        }

        const isOnboardingConnector = conn.id === 'conn-gmail' || conn.id === 'conn-calendar';
        if (isOnboardingConnector && conn.status === 'connected') {
          return conn;
        }

        return { ...conn, status: 'disconnected' as const, progress: 0, syncTime: 'Never' };
      })
    );
  }

  /**
   * Connect an integration — calls /api/integrations/[id]/connect to get a
   * Corsair OAuth URL, opens it in a popup, then polls /api/integrations/[id]/status
   * every 3 s until the connection is confirmed (or 5 min timeout).
   */
  const handleConnectIntegration = async (id: string) => {
    const app = integrationApps.find((a) => a.id === id);
    if (!app || app.status === 'connecting' || app.status === 'connected' || app.comingSoon) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    // Optimistic: show connecting spinner.
    setIntegrationApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'connecting' } : a))
    );

    const connId = mapAppToConnectorId(id);
    if (connId) {
      setConnectors((prev) =>
        prev.map((c) => (c.id === connId ? { ...c, status: 'connecting', progress: 0 } : c))
      );
    }

    setActivities((prev) => [
      {
        id: `log-start-${id}-${Date.now()}`,
        text: `🔌 Initiating connection to ${app.name}…`,
        time: 'Just now',
        type: 'info' as const,
      },
      ...prev.slice(0, 4),
    ]);

    try {
      // Gmail and Calendar use the Corsair OAuth flow via /api/integrations/gmail/connect.
      if (id === 'gmail' || id === 'google_calendar') {
        const res = await fetch('/api/integrations/gmail/connect', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ returnTo: '/dashboard' }),
        });
        const data = await res.json() as { authUrl?: string; connectUrl?: string; error?: string };
        const redirectUrl = data.authUrl || data.connectUrl;
        if (!redirectUrl) {
          setIntegrationApps((prev) =>
            prev.map((a) => (a.id === id ? { ...a, status: 'not_connected' } : a))
          );
          console.error(`[Connect ${id}] Failed:`, data.error || 'No OAuth URL');
          return;
        }
        window.location.href = redirectUrl;
        return;
      }

      const res = await fetch(`/api/integrations/${id}/connect`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json() as { connectUrl?: string; comingSoon?: boolean; error?: string };

      if (data.comingSoon || !data.connectUrl) {
        // Should not happen (button is hidden for coming-soon), but handle gracefully.
        setIntegrationApps((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: 'not_connected' } : a))
        );
        return;
      }

      // Open Corsair's OAuth page in a small popup.
      const popup = window.open(data.connectUrl, `corsair-oauth-${id}`, 'width=620,height=720,left=200,top=100');

      // Poll the status endpoint every 3 s until connected or timed out.
      let elapsed = 0;
      const POLL_INTERVAL = 3000;
      const MAX_WAIT = 5 * 60 * 1000; // 5 minutes

      const pollInterval = setInterval(async () => {
        elapsed += POLL_INTERVAL;

        try {
          const statusRes = await fetch(`/api/integrations/${id}/status`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const statusData = await statusRes.json() as { connected: boolean; lastSynced?: string };

          if (statusData.connected) {
            clearInterval(pollInterval);
            popup?.close();

            setIntegrationApps((prev) =>
              prev.map((a) =>
                a.id === id
                  ? {
                      ...a,
                      status: 'connected' as const,
                      connectedAt: new Date(),
                      lastSynced: statusData.lastSynced ? new Date(statusData.lastSynced) : new Date(),
                    }
                  : a
              )
            );

            if (connId) {
              setConnectors((prev) =>
                prev.map((c) =>
                  c.id === connId ? { ...c, status: 'connected', progress: 100, syncTime: 'Just now' } : c
                )
              );
            }

            setActivities((prev) => [
              {
                id: `log-done-${id}-${Date.now()}`,
                text: `🟢 ${app.name} is now connected. Context sync completed.`,
                time: 'Just now',
                type: 'success' as const,
              },
              ...prev.filter((item) => !item.text.includes(app.name)).slice(0, 4),
            ]);

            // Trigger RAG sync for Zoom/Fireflies like Gmail OAuth callback does
            if (id === 'zoom' || id === 'fireflies') {
              const tenantId = getTenantId(userName, userEmail);
              fetch(`${AGENT_URL}/rag/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tenantId }),
              }).catch((e) => console.error(`[Connect ${id}] RAG sync trigger failed:`, e));
            }
          }
        } catch {
          // Polling errors are transient — ignore and retry.
        }

        // Give up after MAX_WAIT.
        if (elapsed >= MAX_WAIT) {
          clearInterval(pollInterval);
          setIntegrationApps((prev) =>
            prev.map((a) =>
              a.id === id && a.status === 'connecting' ? { ...a, status: 'not_connected' } : a
            )
          );
        }
      }, POLL_INTERVAL);
    } catch (err) {
      console.error(`[Connect ${id}] Failed:`, err);
      setIntegrationApps((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'not_connected' } : a))
      );
    }
  };

  /**
   * Disconnect an integration — optimistic UI update first, then confirms with
   * the backend.  The Corsair tenant credential is NOT revoked programmatically
   * (Corsair doesn't expose a revoke API yet); it can be done via the Corsair
   * dashboard if required.
   */
  const handleDisconnectIntegration = async (id: string) => {
    const app = integrationApps.find((a) => a.id === id);
    if (!app) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    // Optimistic: remove connected status immediately for a snappy UX.
    setIntegrationApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'not_connected', lastSynced: undefined } : a))
    );

    const connId = mapAppToConnectorId(id);
    if (connId) {
      setConnectors((prev) =>
        prev.map((c) =>
          c.id === connId ? { ...c, status: 'disconnected', progress: 0, syncTime: 'Never' } : c
        )
      );
    }

    setActivities((prev) => [
      {
        id: `log-disconnect-${id}-${Date.now()}`,
        text: `🛑 Disconnected from ${app.name}`,
        time: 'Just now',
        type: 'info' as const,
      },
      ...prev.filter((item) => !item.text.includes(app.name)).slice(0, 4),
    ]);

    // Fire-and-forget the server call — UI is already updated.
    fetch(`/api/integrations/${id}/disconnect`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch((err) => console.error(`[Disconnect ${id}]`, err));
  };

  const handleToggleFavoriteIntegration = (id: string) => {
    setIntegrationApps(prev =>
      prev.map(a => (a.id === id ? { ...a, isFavorite: !a.isFavorite } : a))
    );
  };

  // Chat query submission — calls the real LangGraph agent
  const handleSendMessage = async (queryText: string) => {
    // 1. Add user message immediately
    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, {
      id: userMsgId,
      sender: 'user',
      text: queryText,
    }]);

    // 2. Start thinking animation
    setToolTrail([]);
    setThinkingState({
      isThinking: true,
      step: 1,
      progress: 0,
      query: queryText,
    });

    // 3. Animate the thinking steps while the real API call runs
    const progressTimer = setInterval(() => {
      setThinkingState(prev => {
        if (!prev.isThinking) { clearInterval(progressTimer); return prev; }
        const nextProgress = Math.min(prev.progress + Math.floor(Math.random() * 15) + 8, 95);
        const nextStep = nextProgress >= 75 ? 4 : nextProgress >= 50 ? 3 : nextProgress >= 20 ? 2 : 1;
        return { ...prev, progress: nextProgress, step: nextStep as 0|1|2|3|4 };
      });
    }, 300);

    try {
      // 4. Call the real agent — build history from existing messages
      const history = messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

      const token = localStorage.getItem('token');
      const res = await fetch('/api/agent/chat/sync', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: queryText,
          user_id: userEmail || 'dashboard-user',
          tenant_id: getTenantId(userName, userEmail),
          history,
        }),
      });

      const data = await res.json() as {
        response?: string;
        sources?: string[];
        thoughts?: string[];
        toolTrail?: Array<{ tool: string; summary?: string }>;
        actions?: AgentAction[];
        error?: string;
      };

      clearInterval(progressTimer);
      setToolTrail(data.toolTrail || data.thoughts?.map((t) => ({ tool: t, summary: t })) || []);

      const aiResponseText = data.response || data.error || 'No response received from the agent.';

      // 5. Save to memory sidebar if short enough
      const titleExists = memories.some(m => m.title.toLowerCase() === queryText.toLowerCase());
      if (!titleExists && queryText.length < 35 && queryText.trim().length > 4) {
        const newMemory: Memory = {
          id: `mem-${Date.now()}`,
          title: queryText.length > 25 ? queryText.substring(0, 22) + '...' : queryText,
          type: 'chat',
          time: 'Just now',
          category: 'today',
          content: queryText,
          aiResponse: aiResponseText,
        };
        setMemories(prev => [newMemory, ...prev]);
        setSelectedMemoryId(newMemory.id);
      }

      // 6. Display the agent response
      setMessages(prev => [...prev, {
        id: Date.now().toString() + '-ai',
        sender: 'ai',
        text: aiResponseText,
        actions: data.actions ?? [],
        connections: (data.sources || []).map((s) => ({ from: s, to: 'Corsair' })),
      }]);

    } catch (err) {
      clearInterval(progressTimer);
      const errMsg = err instanceof Error ? err.message : 'Unknown error';
      console.error('[Dashboard] Agent call failed:', err);
      setMessages(prev => [...prev, {
        id: Date.now().toString() + '-err',
        sender: 'ai',
        text: `⚠️ Could not reach the Engram agent. Make sure it is running on port 8000.\n\nError: ${errMsg}`,
      }]);
    } finally {
      setThinkingState({ isThinking: false, step: 0, progress: 0, query: '' });
    }
  };

  const getExecutePayload = (action: AgentAction): { type: string; payload: Record<string, unknown> } => {
    switch (action.type) {
      case 'email_draft':
        return {
          type: 'email_send',
          payload: {
            to: action.to,
            subject: action.subject,
            body: action.body,
          },
        };
      case 'calendar_event':
        return { type: 'calendar_event', payload: { ...action } };
      case 'zoom_meeting':
        return { type: 'zoom_meeting', payload: { ...action } };
      case 'reminder':
        return { type: 'reminder', payload: { ...action } };
    }
  };

  const handleExecuteAction = async (
    messageId: string,
    actionIndex: number,
    action: AgentAction
  ) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId
          ? {
              ...msg,
              actionStatus: { ...msg.actionStatus, [actionIndex]: 'executing' as const },
            }
          : msg
      )
    );

    const token = localStorage.getItem('token');
    const tenantId = getTenantId(userName, userEmail);
    const { type, payload } = getExecutePayload(action);

    const endpoint =
      action.type === 'email_draft' ? '/api/email/send' : '/api/actions/execute';

    const requestBody =
      action.type === 'email_draft'
        ? {
            to: action.to,
            subject: action.subject,
            body: action.body,
            tenant_id: tenantId,
          }
        : { type, payload, tenant_id: tenantId };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const data = await res.json() as { success?: boolean; message?: string };

      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Action failed');
      }

      setMessages(prev =>
        prev.map(msg =>
          msg.id === messageId
            ? {
                ...msg,
                actionStatus: { ...msg.actionStatus, [actionIndex]: 'completed' as const },
                actionResults: { ...msg.actionResults, [actionIndex]: data.message || 'Done' },
              }
            : msg
        )
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Action failed';
      setMessages(prev =>
        prev.map(msg =>
          msg.id === messageId
            ? {
                ...msg,
                actionStatus: { ...msg.actionStatus, [actionIndex]: 'failed' as const },
                actionResults: { ...msg.actionResults, [actionIndex]: errMsg },
              }
            : msg
        )
      );
    }
  };

  const handleEditAction = (
    messageId: string,
    actionIndex: number,
    action: AgentAction
  ) => {
    if (action.type !== 'email_draft') return;
    setEditingDraft({ messageId, actionIndex, action });
  };

  const handleSaveEditedDraft = (updated: EmailDraftAction) => {
    if (!editingDraft) return;
    const { messageId, actionIndex } = editingDraft;
    setMessages(prev =>
      prev.map(msg => {
        if (msg.id !== messageId || !msg.actions) return msg;
        const newActions = [...msg.actions];
        newActions[actionIndex] = updated;
        return { ...msg, actions: newActions };
      })
    );
    setEditingDraft(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    router.push('/login');
  };

  const isSubPanelActive = activeNav === 'inbox' || activeNav === 'integrations';
  const sidebarBaseWidth = 220;
  const subPanelWidth = 240;
  const sidebarWidth = isSubPanelActive ? subPanelWidth : 0;

  const inboxUnreadCount = React.useMemo(() => {
    const junkPatterns = [
      /noreply/i, /no-reply/i, /newsletter/i, /notifications?@/i,
      /alerts?@/i, /updates?@/i, /marketing@/i, /donotreply/i,
    ];
    const userEmailLower = userEmail.toLowerCase();
    return emails.filter((email: { from?: string; labelIds?: string[] }) => {
      const from = email.from || '';
      if (userEmailLower && from.toLowerCase().includes(userEmailLower)) return false;
      if (junkPatterns.some((p) => p.test(from))) return false;
      return isEmailUnread(email.labelIds);
    }).length;
  }, [emails, userEmail]);

  const draftsCount = React.useMemo(
    () => emails.filter((e: { labelIds?: string[] }) => e.labelIds?.includes('DRAFT')).length,
    [emails]
  );

  const runSpotlightSearch = async (query: string) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.emails?.length) {
        setActiveNav('inbox');
        setActiveChannel('email');
        const normalized = Array.isArray(data.emails) ? normalizeEmails(data.emails) : [];
        setEmails(normalized);
        toast.success(`Found ${data.emails.length} emails (${data.latencyMs}ms)`);
      } else {
        handleSendMessage(`Search my workspace for: ${query}`);
      }
    } catch {
      handleSendMessage(`Search my workspace for: ${query}`);
    }
  };

  const commandActions: CommandAction[] = [
    { id: 'inbox', label: 'Go to Inbox', hint: 'g i', group: 'Navigation', icon: defaultCommandIcons.mail, run: () => handleSelectWorkspace('inbox') },
    { id: 'calendar', label: 'Go to Calendar', group: 'Navigation', icon: defaultCommandIcons.calendar, run: () => { setActiveNav('calendar'); setUrlState({ workspace: 'calendar' }); } },
    { id: 'compose', label: 'Compose email', hint: 'c', group: 'Email', icon: defaultCommandIcons.compose, run: () => setComposeOpen(true) },
    { id: 'archive', label: 'Archive selected email', hint: 'e', group: 'Email', icon: defaultCommandIcons.archive, run: () => { const id = selectedEmailIds[0]; if (id) archiveEmails([id]); } },
    { id: 'decline', label: 'Decline meeting and suggest tomorrow', group: 'AI', icon: defaultCommandIcons.ai, run: () => handleSendMessage('Decline my next conflicting meeting and suggest tomorrow with a polite reschedule email') },
    { id: 'triage', label: 'Triage my inbox', group: 'AI', icon: defaultCommandIcons.ai, run: () => handleSendMessage('Summarize urgent and action-required emails in my inbox') },
  ];

  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        backgroundColor: isDarkMode ? '#0F1115' : '#FAF6F0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >

      {/* 1.5. Dynamic Sub-Panel */}
      {!isMobile && isSubPanelActive && (
        <div
          style={{
            position: 'fixed',
            left: `${sidebarBaseWidth}px`,
            top: 0,
            height: '100vh',
            width: `${subPanelWidth}px`,
            zIndex: 49,
            backgroundColor: isDarkMode ? '#15181D' : '#F8F3EB',
            borderRight: `1px solid ${isDarkMode ? '#2A2F37' : '#E8DCCB'}`,
            display: 'flex',
            flexDirection: 'column',
            padding: '16px 12px',
            boxSizing: 'border-box',
            overflowY: 'auto',
            backgroundImage: isDarkMode
              ? 'linear-gradient(180deg, rgba(245,158,11,0.06), transparent 52%)'
              : 'linear-gradient(180deg, rgba(255,255,255,0.45), transparent 52%)',
          }}
          className="custom-scrollbar"
        >
          {activeNav === 'inbox' && (
            <>
              {/* Search box */}
              <div style={{ position: 'relative', marginBottom: '18px' }}>
                <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: isDarkMode ? '#9AA3AE' : '#8E765F' }} />
                <input
                  type="text"
                  placeholder="Search here"
                  style={{
                    width: '100%',
                    height: '38px',
                    borderRadius: '16px',
                    border: `1px solid ${isDarkMode ? '#2A2F37' : '#E8DCCB'}`,
                    backgroundColor: isDarkMode ? '#12151A' : '#FFFDF9',
                    paddingLeft: '32px',
                    fontSize: '13px',
                    outline: 'none',
                    color: isDarkMode ? '#E5E7EB' : '#5E4D3D',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <EmailWorkspaceDropdown
                isExpanded={isEmailExpanded}
                onToggleExpand={() => setIsEmailExpanded(prev => !prev)}
                activeWorkspace={activeWorkspace}
                onSelectWorkspace={handleSelectWorkspace}
                isMobile={isMobile}
                isDarkMode={isDarkMode}
                inboxUnreadCount={inboxUnreadCount}
                draftsCount={draftsCount}
              />
            </>
          )}

          {activeNav === 'integrations' && (
            <>
              {/* Search box */}
              <div style={{ position: 'relative', marginBottom: '18px' }}>
                <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: isDarkMode ? '#9AA3AE' : '#8E765F' }} />
                <input
                  type="text"
                  placeholder="Search here"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    height: '38px',
                    borderRadius: '16px',
                    border: `1px solid ${isDarkMode ? '#2A2F37' : '#E8DCCB'}`,
                    backgroundColor: isDarkMode ? '#12151A' : '#FFFDF9',
                    paddingLeft: '32px',
                    fontSize: '13px',
                    outline: 'none',
                    color: isDarkMode ? '#E5E7EB' : '#5E4D3D',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Overview Section */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', padding: '0 4px' }}>
                <span style={{ fontSize: '14px', fontWeight: 700, color: isDarkMode ? '#F3F4F6' : '#2D2B26' }}>Overview</span>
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
                    <Check size={14} style={{ color: isDarkMode ? '#F59E0B' : '#B45309' }} />
                    <span style={{ fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#E5E7EB' : '#5E4D3D' }}>Connected</span>
                  </div>
                  <span style={{
                    fontSize: '10px',
                    color: isDarkMode ? '#F59E0B' : '#B45309',
                    fontWeight: 600,
                    backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.16)' : '#FFF1E0',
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
                    <span style={{ fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#E5E7EB' : '#5E4D3D' }}>Error</span>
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
                    <span style={{ fontSize: '13px', fontWeight: 500, color: isDarkMode ? '#E5E7EB' : '#5E4D3D' }}>Recommended</span>
                  </div>
                  <span style={{
                    fontSize: '10px',
                    color: '#D97706',
                    fontWeight: 600,
                    backgroundColor: isDarkMode ? '#3A2D1D' : '#FEF3C7',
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
                color: isDarkMode ? '#9AA3AE' : '#9A7D62',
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
                  
                  const toggleCategory = (id: string) => {
                    if (id === 'all') {
                      setSelectedCategories(integrationCategories.filter(c => c.id !== 'all').map(c => c.id));
                    } else {
                      setSelectedCategories([id]);
                    }
                  };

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
                        border: isChecked ? 'none' : (isDarkMode ? '1px solid #3B4350' : '1px solid #CFB79D'),
                        backgroundColor: isChecked ? (isDarkMode ? '#F59E0B' : '#D97706') : 'transparent',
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
                        color: isDarkMode ? '#C4CBD4' : '#6B5B4B',
                        userSelect: 'none',
                      }}>
                        {cat.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* 2. Center AI Cortex (Main Area) */}
      <div
        style={{
          marginLeft: isMobile ? 0 : sidebarWidth,
          marginRight: (isMobile || isTablet || activeNav === 'integrations') ? 0 : `${panelWidth}px`,
          flex: 1,
          minWidth: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: isDarkMode ? '#0F1115' : '#FAF6F0',
          position: 'relative',
          transition: 'margin-left 0.3s ease',
        }}
      >
         {/* Paper grain + journal illustration watermark */}
        {activeNav !== 'integrations' && (
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundImage: `
              radial-gradient(circle at 25% 25%, ${isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(120,90,60,0.02)'} 0%, transparent 45%),
              radial-gradient(circle at 75% 70%, ${isDarkMode ? 'rgba(255,255,255,0.045)' : 'rgba(120,90,60,0.015)'} 0%, transparent 42%),
              url(${isDarkMode ? '/dashboard-journal-dark.png' : '/dashboard-journal-light.png'})
            `,
            backgroundSize: isDarkMode ? 'auto, auto, contain' : 'auto, auto, cover',
            backgroundPosition: 'center, center, center',
            backgroundRepeat: 'no-repeat',
            opacity: isDarkMode ? 0.14 : 0.055,
            pointerEvents: 'none',
            zIndex: 0,
          }} />
        )}

        {activeNav === 'integrations' ? (
          <IntegrationGrid
            apps={integrationApps}
            onConnect={handleConnectIntegration}
            onDisconnect={handleDisconnectIntegration}
            onToggleFavorite={handleToggleFavoriteIntegration}
            isDarkMode={isDarkMode}
            isMobile={isMobile}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategories={selectedCategories}
            userName={userName}
            userInitials={userInitials}
          />
        ) : (
          <ErrorBoundary isDarkMode={isDarkMode} fallbackTitle="Failed to load workspace">
          <CenterWorkspace
            activeNav={activeNav}
            activeChannel={activeChannel}
            activeWorkspace={activeWorkspace}
            userEmail={userEmail}
            activeCategoryTab={activeCategoryTab}
            setActiveCategoryTab={setActiveCategoryTab}
            isDarkMode={isDarkMode}
            emails={emails}
            isLoadingEmails={isLoadingEmails}
            emailError={emailError}
            gmailConnectUrl={gmailConnectUrl}
            onRefetchEmails={() => fetchEmails(true)}
            onSendMessage={handleSendMessage}
            calendarEvents={calendarEvents}
            isLoadingCalendar={isLoadingCalendar}
            calendarError={calendarError}
            calendarConnectUrl={calendarConnectUrl}
            onRefetchCalendar={fetchCalendar}
            onSaveCalendarEvent={saveCalendarEvent}
            isZoomConnected={integrationApps.find(a => a.id === 'zoom')?.status === 'connected'}
            isFirefliesConnected={integrationApps.find(a => a.id === 'fireflies')?.status === 'connected'}
            onConnectZoom={() => handleConnectIntegration('zoom')}
            onConnectFireflies={() => handleConnectIntegration('fireflies')}
            tenantId={getTenantId(userName, userEmail)}
            selectedThreadId={threadFromUrl}
            onThreadSelect={(id) => setUrlState({ thread: id })}
            selectedEmailIds={selectedEmailIds}
            onToggleEmailSelect={handleToggleEmailSelect}
            onArchiveEmails={archiveEmails}
            onSnoozeEmail={snoozeFocusedEmail}
            composeOpen={composeOpen}
            onComposeOpenChange={setComposeOpen}
            calendarDateFromUrl={dateFromUrl}
          />
          </ErrorBoundary>
        )}
      </div>

      {/* 3. Right Sidebar (Chat & Agent) - 380px */}
      {activeNav !== 'integrations' && (
        <div
          style={{
            position: 'fixed',
            right: 0,
            top: 0,
            height: '100vh',
            width: isMobile ? '100%' : `${panelWidth}px`,
            display: isMobile && !isSidebarOpen ? 'none' : 'flex',
            flexDirection: 'column',
            backgroundColor: isDarkMode ? '#15181D' : '#FFFDF9',
            borderLeft: `1px solid ${isDarkMode ? '#2A2F37' : '#E8DCCB'}`,
            zIndex: 40,
          }}
        >
          {/* Resize Handle (only for non-mobile) */}
          {!isMobile && (
            <div
              onMouseDown={startResize}
              style={{
                position: 'absolute',
                left: '-3px',
                top: 0,
                bottom: 0,
                width: '6px',
                cursor: 'col-resize',
                zIndex: 50,
                backgroundColor: 'transparent',
                transition: 'background-color 0.3s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isDarkMode ? '#F59E0B' : '#D97706'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            />
          )}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <ChatWindow
              messages={messages}
              selectedMemoryTitle={activeMemory ? activeMemory.title : null}
              thinkingState={thinkingState}
              toolTrail={toolTrail}
              onClickTemplate={handleSendMessage}
              onNewThought={handleNewThought}
              isDarkMode={isDarkMode}
              isMobile={isMobile}
              onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
              userName={userName}
              userInitials={userInitials}
              unreadCount={inboxUnreadCount}
              onExecuteAction={handleExecuteAction}
              onEditAction={handleEditAction}
            />
          </div>

          <div style={{ position: 'relative', zIndex: 2 }}>
            <PromptInput
              onSend={handleSendMessage}
              disabled={thinkingState.isThinking}
              isDarkMode={isDarkMode}
              isMobile={isMobile}
            />
          </div>
        </div>
      )}

      {editingDraft && (
        <EditEmailDraftModal
          action={editingDraft.action}
          isDarkMode={isDarkMode}
          onSave={handleSaveEditedDraft}
          onClose={() => setEditingDraft(null)}
        />
      )}

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        isDarkMode={isDarkMode}
        onSearch={runSpotlightSearch}
        actions={commandActions}
      />
    </div>
  );
}

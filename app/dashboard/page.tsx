'use client';

import React, { useState, useEffect } from 'react';
import MemorySidebar, { Connector } from '@/components/dashboard/MemorySidebar';
import IntelligencePanel from '@/components/dashboard/IntelligencePanel';
import ChatWindow, { ChatMessage } from '@/components/dashboard/ChatWindow';
import PromptInput from '@/components/dashboard/PromptInput';
import { Memory } from '@/components/dashboard/MemoryCard';
import { ActivityItem } from '@/components/dashboard/BrainActivity';
import IntegrationGrid from '@/components/integrations/IntegrationGrid';
import { IntegrationApp } from '@/components/integrations/IntegrationCard';

// ─── Initial Mock Connectors ─────────────────
const initialConnectors: Connector[] = [
  {
    id: 'conn-gmail',
    name: 'Gmail',
    icon: 'gmail',
    status: 'connected',
    progress: 100,
    details: 'Connect to sync emails',
    syncTime: 'Just now',
    capabilities: ['Index emails', 'Extract contacts', 'Map relationships']
  },
  {
    id: 'conn-calendar',
    name: 'Google Calendar',
    icon: 'calendar',
    status: 'connected',
    progress: 100,
    details: 'Connect to sync calendar events',
    syncTime: 'Just now',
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
    status: 'connected',
    progress: 100,
    details: 'Connect to index workspace pages',
    syncTime: 'Just now',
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
    status: 'connected',
    progress: 100,
    details: 'Connect to sync conversations',
    syncTime: 'Just now',
    capabilities: ['Index channels', 'Map organizational knowledge']
  }
];

// ─── Initial 34 Marketplace Integrations ─────
const initialIntegrationApps: IntegrationApp[] = [
  { id: 'gmail', name: 'Gmail', icon: 'gmail', category: 'Communication', categories: ['communication'], description: 'Read emails, summarize support threads, draft replies, and query inbox using AI.', status: 'connected', lastSynced: new Date(Date.now() - 120000), isFavorite: true, popularity: 98, keywords: ['gmail', 'email', 'google', 'communication', 'inbox'], connectedAt: new Date(Date.now() - 86400000), recommended: true },
  { id: 'outlook', name: 'Outlook', icon: 'outlook', category: 'Communication', categories: ['communication'], description: 'Sync your Microsoft Outlook emails, parse support requests, and generate replies.', status: 'not_connected', popularity: 82, keywords: ['outlook', 'email', 'microsoft', 'communication', 'inbox'] },
  { id: 'google_calendar', name: 'Google Calendar', icon: 'google_calendar', category: 'Calendar', categories: ['calendar'], description: 'Index your calendar events, map your meeting context, and look up availability.', status: 'connected', lastSynced: new Date(Date.now() - 300000), popularity: 95, keywords: ['google calendar', 'calendar', 'scheduling', 'events'], connectedAt: new Date(Date.now() - 4800000) },
  { id: 'outlook_calendar', name: 'Outlook Calendar', icon: 'outlook_calendar', category: 'Calendar', categories: ['calendar'], description: 'Sync Microsoft Outlook calendars, coordinate schedules, and index meeting details.', status: 'error', popularity: 70, keywords: ['outlook calendar', 'calendar', 'scheduling', 'events', 'microsoft'] },
  { id: 'cal_com', name: 'Cal.com', icon: 'cal_com', category: 'Calendar', categories: ['calendar'], description: 'Sync booking details, capture availability, and manage appointment events.', status: 'not_connected', popularity: 65, keywords: ['cal.com', 'cal', 'calendar', 'scheduling'] },
  { id: 'calendly', name: 'Calendly', icon: 'calendly', category: 'Calendar', categories: ['calendar'], description: 'Sync meetings scheduled via Calendly and capture customer discovery records.', status: 'not_connected', popularity: 88, keywords: ['calendly', 'calendar', 'scheduling'] },
  { id: 'teams', name: 'Microsoft Teams', icon: 'teams', category: 'Meetings', categories: ['communication'], description: 'Sync chat histories, meeting transcripts, and project notes across Teams channels.', status: 'not_connected', popularity: 87, keywords: ['microsoft teams', 'teams', 'meetings', 'communication', 'chat'] },
  { id: 'zoom', name: 'Zoom', icon: 'zoom', category: 'Meetings', categories: ['communication'], description: 'Ingest Zoom transcripts, analyze key takeaways, and extract action items.', status: 'not_connected', popularity: 92, keywords: ['zoom', 'meetings', 'communication', 'video', 'calls'] },
  { id: 'slack', name: 'Slack', icon: 'slack', category: 'Meetings', categories: ['communication', 'engineering'], description: 'Sync Slack channels and direct messages to index team knowledge.', status: 'connected', lastSynced: new Date(Date.now() - 600000), isFavorite: true, popularity: 99, keywords: ['slack', 'meetings', 'communication', 'chat', 'messaging'], connectedAt: new Date(Date.now() - 3600000), recommended: true },
  { id: 'discord', name: 'Discord', icon: 'discord', category: 'Meetings', categories: ['communication'], description: 'Index community conversations, support logs, and announcements from Discord.', status: 'not_connected', popularity: 78, keywords: ['discord', 'meetings', 'communication', 'chat', 'messaging', 'community'] },
  { id: 'notion', name: 'Notion', icon: 'notion', category: 'Documents', categories: ['documents'], description: 'Parse team wikis, project documentation, roadmaps, and research databases.', status: 'connected', lastSynced: new Date(Date.now() - 420000), popularity: 97, keywords: ['notion', 'documents', 'knowledge', 'wiki', 'notes'], connectedAt: new Date(Date.now() - 7200000), recommended: true },
  { id: 'google_drive', name: 'Google Drive', icon: 'google_drive', category: 'Documents', categories: ['documents'], description: 'Search and read PDFs, text documents, slide decks, and spreadsheets in Drive.', status: 'not_connected', popularity: 94, keywords: ['google drive', 'drive', 'documents', 'files', 'storage', 'pdf'] },
  { id: 'onedrive', name: 'OneDrive', icon: 'onedrive', category: 'Documents', categories: ['documents'], description: 'Parse OneDrive files, office documents, and team spreadsheets.', status: 'not_connected', popularity: 76, keywords: ['onedrive', 'documents', 'files', 'storage', 'microsoft'] },
  { id: 'airtable', name: 'Airtable', icon: 'airtable', category: 'Documents', categories: ['documents'], description: 'Sync Airtable bases, index spreadsheets, and search data records.', status: 'not_connected', popularity: 84, keywords: ['airtable', 'documents', 'database', 'spreadsheet', 'data'] },
  { id: 'jira', name: 'Jira', icon: 'jira', category: 'Project Management', categories: ['engineering'], description: 'Index engineering backlogs, track ticket statuses, and summarize sprint cycles.', status: 'not_connected', popularity: 89, keywords: ['jira', 'project management', 'developer tools', 'engineering', 'tickets', 'bugs'], recommended: true },
  { id: 'linear', name: 'Linear', icon: 'linear', category: 'Project Management', categories: ['engineering'], description: 'Sync Linear issues, track development logs, and coordinate sprint updates.', status: 'not_connected', popularity: 91, keywords: ['linear', 'project management', 'developer tools', 'engineering', 'tickets', 'issues'] },
  { id: 'todoist', name: 'Todoist', icon: 'todoist', category: 'Project Management', categories: ['calendar', 'engineering'], description: 'Sync personal task lists, track action items, and complete items via chat.', status: 'not_connected', popularity: 80, keywords: ['todoist', 'project management', 'calendar', 'tasks', 'todo', 'scheduling'] },
  { id: 'exa', name: 'Exa', icon: 'exa', category: 'AI Search', categories: ['all'], description: 'Use neural search API to retrieve crawled answers from the web.', status: 'not_connected', popularity: 58, keywords: ['exa', 'ai search', 'search', 'crawling', 'neural'] },
  { id: 'firecrawl', name: 'Firecrawl', icon: 'firecrawl', category: 'AI Crawling', categories: ['all'], description: 'Crawl websites and convert pages to structured markdown for AI training.', status: 'not_connected', popularity: 72, keywords: ['firecrawl', 'ai crawling', 'crawler', 'scraping', 'markdown'] },
  { id: 'hubspot', name: 'HubSpot', icon: 'hubspot', category: 'CRM', categories: ['sales'], description: 'Sync customer accounts, deals records, pipeline stages, and contact info, and track customer support tickets.', status: 'not_connected', popularity: 90, keywords: ['hubspot', 'crm', 'sales', 'support', 'tickets', 'customer support', 'hubspot tickets'], recommended: true },
  { id: 'intercom', name: 'Intercom', icon: 'intercom', category: 'CRM', categories: ['communication', 'sales'], description: 'Sync support ticket histories and customer messages from Intercom.', status: 'not_connected', popularity: 83, keywords: ['intercom', 'crm', 'sales', 'support', 'tickets', 'chat', 'customer support'] },
  { id: 'zendesk', name: 'Zendesk', icon: 'zendesk', category: 'CRM', categories: ['communication', 'sales'], description: 'Sync help desk tickets, track support SLAs, and map user requests.', status: 'not_connected', popularity: 85, keywords: ['zendesk', 'crm', 'sales', 'support', 'tickets', 'helpdesk', 'customer support'] },
  { id: 'typeform', name: 'Typeform', icon: 'typeform', category: 'Forms', categories: ['sales'], description: 'Index form responses, parse feedback sheets, and map survey data.', status: 'not_connected', popularity: 81, keywords: ['typeform', 'forms', 'surveys', 'feedback'] },
  { id: 'tally', name: 'Tally.so', icon: 'tally', category: 'Forms', categories: ['sales'], description: 'Import Tally form submissions and parse customer inquiries.', status: 'not_connected', popularity: 75, keywords: ['tally', 'tally.so', 'forms', 'surveys', 'feedback'] },
  { id: 'grafana', name: 'Grafana', icon: 'grafana', category: 'Analytics', categories: ['analytics'], description: 'Ingest analytics data logs, monitor server health, and alert AI of metric errors.', status: 'not_connected', popularity: 68, keywords: ['grafana', 'analytics', 'monitoring', 'metrics', 'dashboards'] },
  { id: 'pagerduty', name: 'PagerDuty', icon: 'pagerduty', category: 'Analytics', categories: ['analytics'], description: 'Sync incident alerts, summarize pager rotations, and automate escalation steps.', status: 'not_connected', popularity: 74, keywords: ['pagerduty', 'analytics', 'monitoring', 'incidents', 'alerts', 'escalation'] },
  { id: 'posthog', name: 'PostHog', icon: 'posthog', category: 'Analytics', categories: ['analytics'], description: 'Index web analytics logs, query conversion funnels, and list user sessions.', status: 'not_connected', popularity: 79, keywords: ['posthog', 'analytics', 'product', 'user tracking', 'funnels'] },
  { id: 'amplitude', name: 'Amplitude', icon: 'amplitude', category: 'Analytics', categories: ['analytics'], description: 'Sync product analytics reports and track user behaviors.', status: 'not_connected', popularity: 77, keywords: ['amplitude', 'analytics', 'product', 'user tracking'] },
  { id: 'github', name: 'GitHub', icon: 'github', category: 'Developer Tools', categories: ['engineering'], description: 'Index repository code, search pull requests, and track codebase modifications.', status: 'not_connected', popularity: 96, keywords: ['github', 'developer tools', 'git', 'code', 'repository', 'engineering'] },
  { id: 'resend', name: 'Resend', icon: 'resend', category: 'Developer Tools', categories: ['engineering'], description: 'Automate email notification workflows and track delivery logs.', status: 'not_connected', popularity: 69, keywords: ['resend', 'developer tools', 'email', 'api', 'engineering'] },
  { id: 'stripe', name: 'Stripe', icon: 'stripe', category: 'Payments', categories: ['payments'], description: 'Sync payouts, lookup subscription invoices, and trace transaction records.', status: 'not_connected', popularity: 96, keywords: ['stripe', 'payments', 'billing', 'invoices', 'subscriptions'] },
  { id: 'razorpay', name: 'Razorpay', icon: 'razorpay', category: 'Payments', categories: ['payments'], description: 'Index razorpay subscription logs, sync transactions, and track payments.', status: 'not_connected', popularity: 73, keywords: ['razorpay', 'payments', 'billing', 'invoices', 'subscriptions'] },
  { id: 'bluesky', name: 'Bluesky', icon: 'bluesky', category: 'Social', categories: ['all'], description: 'Index corporate updates and monitor social mentions on Bluesky.', status: 'not_connected', popularity: 60, keywords: ['bluesky', 'social', 'microblogging', 'feed'] },
  { id: 'fireflies', name: 'Fireflies', icon: 'fireflies', category: 'Meetings', categories: ['communication'], description: 'Transcribe meeting calls, index recordings, and summarize task items.', status: 'not_connected', popularity: 86, keywords: ['fireflies', 'meetings', 'transcripts', 'recording', 'calls'] },
];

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



export default function DashboardPage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [connectors, setConnectors] = useState<Connector[]>(initialConnectors);
  const [integrationApps, setIntegrationApps] = useState<IntegrationApp[]>(initialIntegrationApps);
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [windowWidth, setWindowWidth] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth;
    }
    return 1200;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<'inbox' | 'teams' | 'integrations' | 'knowledge' | 'ai' | 'automations' | 'settings' | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'msg', 'ecommerce', 'crm', 'project', 'ai', 'analytics', 'collab'
  ]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleResize = () => setWindowWidth(window.innerWidth);
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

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

  const handleConnectIntegration = (id: string) => {
    const app = integrationApps.find(a => a.id === id);
    if (!app || app.status === 'connecting' || app.status === 'connected') return;

    // 1. Set status to connecting
    setIntegrationApps(prev =>
      prev.map(a => (a.id === id ? { ...a, status: 'connecting' } : a))
    );

    // Sync knowledge graph connector status if applicable
    const connId = mapAppToConnectorId(id);
    if (connId) {
      setConnectors(prev =>
        prev.map(c => (c.id === connId ? { ...c, status: 'connecting', progress: 0 } : c))
      );
    }

    // Add activity log
    const startLog: ActivityItem = {
      id: `log-start-${id}-${Date.now()}`,
      text: `🔌 Initiating connection to ${app.name}...`,
      time: 'Just now',
      type: 'info',
    };
    setActivities(prev => [startLog, ...prev.slice(0, 4)]);

    // Simulate progress
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      
      // Update knowledge graph progress in sync
      if (connId) {
        setConnectors(prev =>
          prev.map(c => (c.id === connId ? { ...c, progress: currentProgress } : c))
        );
      }

      if (currentProgress >= 100) {
        clearInterval(interval);

        // Update integration status to connected
        setIntegrationApps(prev =>
          prev.map(a =>
            a.id === id
              ? {
                  ...a,
                  status: 'connected',
                  lastSynced: new Date(),
                  connectedAt: new Date(),
                }
              : a
          )
        );

        if (connId) {
          setConnectors(prev =>
            prev.map(c => (c.id === connId ? { ...c, status: 'connected', progress: 100, syncTime: 'Just now' } : c))
          );
        }

        // Add success activity log
        const completionLog: ActivityItem = {
          id: `log-done-${id}-${Date.now()}`,
          text: `🟢 ${app.name} is now connected. Context sync completed successfully.`,
          time: 'Just now',
          type: 'success',
        };
        setActivities(prev => [completionLog, ...prev.filter(item => !item.text.includes(app.name)).slice(0, 4)]);
      }
    }, 200);
  };

  const handleDisconnectIntegration = (id: string) => {
    const app = integrationApps.find(a => a.id === id);
    if (!app) return;

    setIntegrationApps(prev =>
      prev.map(a => (a.id === id ? { ...a, status: 'not_connected', lastSynced: undefined } : a))
    );

    const connId = mapAppToConnectorId(id);
    if (connId) {
      setConnectors(prev =>
        prev.map(c => (c.id === connId ? { ...c, status: 'disconnected', progress: 0, syncTime: 'Never' } : c))
      );
    }

    const disconnectLog: ActivityItem = {
      id: `log-disconnect-${id}-${Date.now()}`,
      text: `🛑 Disconnected from ${app.name}`,
      time: 'Just now',
      type: 'info',
    };
    setActivities(prev => [disconnectLog, ...prev.filter(item => !item.text.includes(app.name)).slice(0, 4)]);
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

      const res = await fetch('/api/agent/chat/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: queryText,
          user_id: 'dashboard-user',
          tenant_id: 'default',
          history,
        }),
      });

      const data = await res.json() as {
        response?: string;
        sources?: string[];
        error?: string;
      };

      clearInterval(progressTimer);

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
        connections: [],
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
  return (
    <div
      className={!isDarkMode ? 'dashboard-light-mode' : ''}
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        backgroundColor: isDarkMode ? '#0B131A' : '#FAFBFC',
        fontFamily: 'Inter, system-ui, sans-serif',
        overflow: 'hidden',
        color: isDarkMode ? '#F8FAFC' : '#111827',
      }}
    >
      {/* Mobile Sidebar Backdrop */}
      {isMobile && isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            zIndex: 45,
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        />
      )}

      {/* 1. Left Memory & Connectors Sidebar (440px) */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          height: '100vh',
          width: isMobile ? ((activeNav === 'inbox' || activeNav === 'integrations') ? '280px' : '60px') : ((activeNav === 'inbox' || activeNav === 'integrations') ? '440px' : '200px'),
          zIndex: 50,
          transform: isMobile ? (isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)') : 'none',
          transition: isMobile ? 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)' : 'width 0.2s ease',
          overflow: 'hidden',
        }}
      >
        <MemorySidebar
          connectors={connectors}
          integrationApps={integrationApps}
          onNewThought={() => {
            handleNewThought();
            if (isMobile) setIsSidebarOpen(false);
          }}
          onConnect={handleConnect}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode(prev => !prev)}
          isMobile={isMobile}
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
      </div>

      {/* 2. Center AI Cortex (Main Area) */}
      <div
        style={{
          marginLeft: isMobile ? 0 : ((activeNav === 'inbox' || activeNav === 'integrations') ? '440px' : '200px'),
          marginRight: (isMobile || isTablet || activeNav === 'integrations') ? 0 : '320px',
          flex: 1,
          minWidth: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: isDarkMode ? '#0B131A' : '#F6F6F3',
          position: 'relative',
          transition: 'margin 0.2s ease',
        }}
      >
         {/* Decorative Grid Meshes (Soft Gold/Yellow glow aesthetic) */}
        {activeNav !== 'integrations' && (
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundImage: isDarkMode ? `
              radial-gradient(ellipse 60% 40% at 50% 10%, rgba(245, 192, 56, 0.08) 0%, transparent 60%),
              radial-gradient(ellipse 50% 40% at 80% 80%, rgba(245, 192, 56, 0.05) 0%, transparent 60%)
            ` : `
              radial-gradient(ellipse 60% 40% at 50% 10%, rgba(184, 142, 16, 0.04) 0%, transparent 60%),
              radial-gradient(ellipse 50% 40% at 80% 80%, rgba(184, 142, 16, 0.02) 0%, transparent 60%)
            `,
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
          />
        ) : (
          <>
            {/* Chat Stream Window */}
            <div style={{ flex: 1, zIndex: 1, overflow: 'hidden' }}>
              <ChatWindow
                messages={messages}
                selectedMemoryTitle={activeMemory ? activeMemory.title : null}
                thinkingState={thinkingState}
                onClickTemplate={handleSendMessage}
                onNewThought={handleNewThought}
                isDarkMode={isDarkMode}
                isMobile={isMobile}
                onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
              />
            </div>

            {/* Prompt Input Bar (Fixed Bottom) */}
            <div style={{ zIndex: 2, position: 'relative' }}>
              <PromptInput
                onSend={handleSendMessage}
                disabled={thinkingState.isThinking}
                isDarkMode={isDarkMode}
                isMobile={isMobile}
              />
            </div>
          </>
        )}
      </div>

      {/* 3. Right Intelligence Sidebar (320px) */}
      {!(isMobile || isTablet) && activeNav !== 'integrations' && (
        <IntelligencePanel 
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}

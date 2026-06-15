'use client';

import React, { useState, useEffect } from 'react';
import MemorySidebar, { Connector } from '@/components/dashboard/MemorySidebar';
import IntelligencePanel from '@/components/dashboard/IntelligencePanel';
import ChatWindow, { ChatMessage } from '@/components/dashboard/ChatWindow';
import PromptInput from '@/components/dashboard/PromptInput';
import { Memory } from '@/components/dashboard/MemoryCard';
import { ActivityItem } from '@/components/dashboard/BrainActivity';

// ─── Initial Mock Connectors ─────────────────
const initialConnectors: Connector[] = [
  {
    id: 'conn-gmail',
    name: 'Gmail',
    icon: 'gmail',
    status: 'disconnected',
    progress: 0,
    details: 'Connect to sync emails',
    syncTime: 'Never',
    capabilities: ['Index emails', 'Extract contacts', 'Map relationships']
  },
  {
    id: 'conn-calendar',
    name: 'Google Calendar',
    icon: 'calendar',
    status: 'disconnected',
    progress: 0,
    details: 'Connect to sync calendar events',
    syncTime: 'Never',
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

// ─── Initial Mock Memories ───────────────────
const initialMemories: Memory[] = [];

// ─── Connector Updates Map ───────────────────
const connectorUpdatesMap: Record<string, { text: string; time: string; type: 'info' | 'success' | 'alert' }[] > = {
  'conn-gmail': [
    { text: '📬 Gmail: New email from Rahul: "Revised subscription endpoints structure"', time: 'Just now', type: 'info' },
    { text: '📬 Gmail: 3 unread support tickets synchronized into agent memory bank', time: '5m ago', type: 'success' },
  ],
  'conn-calendar': [
    { text: '📅 Calendar: Meeting synced: "Weekly sync with Corsair dev team" in 15m', time: 'Just now', type: 'info' },
  ],
  'conn-zoom': [
    { text: '🎥 Zoom: Transcript parsed: "Pitch deck feedback" (7 action items extracted)', time: 'Just now', type: 'success' },
  ],
  'conn-notion': [
    { text: '📝 Notion: Page updated: "Funding Strategy v2" by Rahul', time: '1m ago', type: 'info' },
  ],
  'conn-drive': [
    { text: '📁 Drive: Files indexed: "pricing_strategy_spreadsheet.xlsx"', time: '2m ago', type: 'success' },
  ],
  'conn-slack': [
    { text: '💬 Slack: Message in #engineering: "API keys refreshed"', time: 'Just now', type: 'alert' },
  ]
};



export default function DashboardPage() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [connectors, setConnectors] = useState<Connector[]>(initialConnectors);
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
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

  // Chat query submission
  const startThinkingSimulation = (queryText: string) => {
    // 1. Add user message
    const userMsgId = Date.now().toString();
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: queryText
    };
    setMessages(prev => [...prev, newUserMessage]);

    // 2. Set thinking
    setThinkingState({
      isThinking: true,
      step: 1,
      progress: 0,
      query: queryText
    });

    // 3. Increment progress to simulate searches across Gmail, Zoom, Notion, Calendar
    setTimeout(() => {
      setThinkingState(prev => ({ ...prev, step: 2, progress: 10 }));
      
      let currentProgress = 10;
      const progressInterval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 20) + 10;
        
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(progressInterval);
          
          // Step 3 (Connecting context): After checks are complete
          setTimeout(() => {
            setThinkingState(prev => ({ ...prev, step: 3 }));
            
            // Step 4 (Generating final insight text): After 1.5s
            setTimeout(() => {
              setThinkingState(prev => ({ ...prev, step: 4 }));
              
              // Final answer display: After 1.2s
              setTimeout(() => {
                let aiResponseText = '';
                let connections: { from: string; to: string }[] = [];
                const lowQuery = queryText.toLowerCase();

                const isZoomConnected = connectors.find(c => c.id === 'conn-zoom')?.status === 'connected';
                const isNotionConnected = connectors.find(c => c.id === 'conn-notion')?.status === 'connected';

                if (lowQuery.includes('investor') || lowQuery.includes('pricing') || lowQuery.includes('strategy')) {
                  if (isZoomConnected && isNotionConnected) {
                    aiResponseText = `On May 10th, during the Zoom call with Rahul, the investor suggested moving from a monthly subscription to a usage-based model.\n\nI found supporting notes in your Notion page "Funding Strategy".`;
                    connections = [
                      { from: 'Zoom call transcript', to: 'Notion notes' },
                      { from: 'Rahul Call (May 10th)', to: 'Funding Strategy' }
                    ];
                  } else if (isZoomConnected) {
                    aiResponseText = `On the Zoom call with Rahul (May 10th), the investor suggested moving from a monthly subscription to a usage-based model. However, the Notion page "Funding Strategy" is currently disconnected. Connect Notion to index meeting notes.`;
                    connections = [
                      { from: 'Zoom call transcript', to: 'Unmapped Knowledge' }
                    ];
                  } else if (isNotionConnected) {
                    aiResponseText = `Found supporting notes in your Notion page "Funding Strategy" suggesting pricing structures. However, Zoom transcripts are disconnected. Connect Zoom to cross-reference call records with Rahul.`;
                    connections = [
                      { from: 'Notion notes', to: 'Unmapped meeting context' }
                    ];
                  } else {
                    aiResponseText = `No connected sources found for this query. Please connect Zoom and Notion in the left sidebar to index transcripts and funding strategy documents.`;
                  }
                } else if (lowQuery.includes('action') || lowQuery.includes('zoom') || lowQuery.includes('extract')) {
                  if (isZoomConnected) {
                    aiResponseText = `Action items extracted from Zoom meeting with Rahul (May 10th):\n\n1. Update Razorpay subscription endpoint mappings.\n2. Consolidate Gmail thread on autonomous agents.\n3. Push new pitch slides to Google Drive.`;
                    connections = [
                      { from: 'Zoom Meeting', to: 'Task List' }
                    ];
                  } else {
                    aiResponseText = `Zoom is not connected. Connect Zoom / Meet in the left sidebar to ingest transcripts and extract action items.`;
                  }
                } else if (lowQuery.includes('roadmap') || lowQuery.includes('notion')) {
                  if (isNotionConnected) {
                    aiResponseText = `Indexed Notion roadmap updates:\n\n• Milestones: Corsair Hackathon MVP delivery scheduled for this week\n• Status: Next.js API Routes consolidation complete\n• Blockers: None reported`;
                    connections = [
                      { from: 'Notion roadmap', to: 'Build milestones' }
                    ];
                  } else {
                    aiResponseText = `Notion is not connected. Connect Notion in the left sidebar to parse roadmap workspaces.`;
                  }
                } else {
                  const hasConnections = connectors.some(c => c.status === 'connected');
                  if (hasConnections) {
                    aiResponseText = `I have parsed your prompt: "${queryText}". I searched your active connected databases, but found no direct matches. Connecting other workspace integrations will expand the search index scope.`;
                  } else {
                    aiResponseText = `No connected sources found. Connect Gmail, Zoom, or Notion in the left sidebar to index neural nodes and query your AI brain.`;
                  }
                }

                // Append to sidebar memory feed if unique (Learning simulation)
                const titleExists = memories.some(m => m.title.toLowerCase() === queryText.toLowerCase());
                if (!titleExists && queryText.length < 35 && queryText.trim().length > 4) {
                  const newMemory: Memory = {
                    id: `mem-${Date.now()}`,
                    title: queryText.length > 25 ? queryText.substring(0, 22) + '...' : queryText,
                    type: 'chat',
                    time: 'Just now',
                    category: 'today',
                    content: queryText,
                    aiResponse: aiResponseText
                  };
                  setMemories(prev => [newMemory, ...prev]);
                  setSelectedMemoryId(newMemory.id);
                }

                const newAiMessage: ChatMessage = {
                  id: Date.now().toString() + '-ai',
                  sender: 'ai',
                  text: aiResponseText,
                  connections
                };

                setMessages(prev => [...prev, newAiMessage]);
                setThinkingState({
                  isThinking: false,
                  step: 0,
                  progress: 0,
                  query: ''
                });

              }, 1200);
            }, 1500);
          }, 1200);
        } else {
          setThinkingState(prev => ({ ...prev, progress: currentProgress }));
        }
      }, 180);
    }, 1000);
  };
  return (
    <div
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        backgroundColor: isDarkMode ? '#0B131A' : '#FAF9F6', // Dark/Light background
        fontFamily: 'Inter, system-ui, sans-serif',
        overflow: 'hidden',
        color: isDarkMode ? '#F8FAFC' : '#1E293B',
      }}
    >
      {/* 1. Left Memory & Connectors Sidebar (350px) */}
      <MemorySidebar
        connectors={connectors}
        memories={memories}
        selectedMemoryId={selectedMemoryId}
        onSelectMemory={handleSelectMemory}
        onNewThought={handleNewThought}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(prev => !prev)}
      />

      {/* 2. Center AI Cortex (Main Area) */}
      <div
        style={{
          marginLeft: '350px',
          marginRight: '320px',
          flex: 1,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: isDarkMode ? '#0B131A' : '#FAF9F6',
          position: 'relative',
        }}
      >
         {/* Decorative Grid Meshes (Soft Gold/Yellow glow aesthetic) */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: isDarkMode ? `
            radial-gradient(ellipse 60% 40% at 50% 10%, rgba(245, 192, 56, 0.08) 0%, transparent 60%),
            radial-gradient(ellipse 50% 40% at 80% 80%, rgba(245, 192, 56, 0.05) 0%, transparent 60%)
          ` : `
            radial-gradient(ellipse 60% 40% at 50% 10%, rgba(184, 142, 16, 0.05) 0%, transparent 60%),
            radial-gradient(ellipse 50% 40% at 80% 80%, rgba(184, 142, 16, 0.03) 0%, transparent 60%)
          `,
          pointerEvents: 'none',
          zIndex: 0,
        }} />

        {/* Chat Stream Window */}
        <div style={{ flex: 1, zIndex: 1, overflow: 'hidden' }}>
          <ChatWindow
            messages={messages}
            selectedMemoryTitle={activeMemory ? activeMemory.title : null}
            thinkingState={thinkingState}
            onClickTemplate={startThinkingSimulation}
            onNewThought={handleNewThought}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Prompt Input Bar (Fixed Bottom) */}
        <div style={{ zIndex: 2, position: 'relative' }}>
          <PromptInput
            onSend={startThinkingSimulation}
            disabled={thinkingState.isThinking}
            isDarkMode={isDarkMode}
          />
        </div>
      </div>

      {/* 3. Right Intelligence Sidebar (320px) */}
      <IntelligencePanel 
        activities={activities} 
        memories={memories} 
        connectors={connectors} 
        isDarkMode={isDarkMode}
      />
    </div>
  );
}

'use client';

import React from 'react';
import { Star, ArrowRight } from 'lucide-react';
import { renderIntegrationLogo } from './logos';

interface RecommendationItem {
  id: string;
  appId: string;
  name: string;
  icon: string;
  tip: string;
  isConnected: boolean;
}

interface RecommendedSectionProps {
  onConnectApp: (appId: string) => void;
  isDarkMode: boolean;
  connectedAppIds: string[];
}

export default function RecommendedSection({
  onConnectApp,
  isDarkMode,
  connectedAppIds,
}: RecommendedSectionProps) {
  
  // Custom recommendation items
  const recommendations: RecommendationItem[] = [
    {
      id: 'rec-slack',
      appId: 'slack',
      name: 'Slack',
      icon: 'slack',
      tip: 'Connect Slack to allow Engram AI to understand team conversations and automatically index shared documents.',
      isConnected: connectedAppIds.includes('slack'),
    },
    {
      id: 'rec-jira',
      appId: 'jira',
      name: 'Jira',
      icon: 'jira',
      tip: 'Connect Jira to allow Engram AI to track engineering progress, match sprint context, and summarize bug logs.',
      isConnected: connectedAppIds.includes('jira'),
    },
    {
      id: 'rec-notion',
      appId: 'notion',
      name: 'Notion',
      icon: 'notion',
      tip: 'Connect Notion to build a unified organizational knowledge base and query project wikis directly from chat.',
      isConnected: connectedAppIds.includes('notion'),
    },
  ];

  // Filter recommendations to show only those that are NOT yet connected
  const activeRecs = recommendations.filter(rec => !rec.isConnected);

  if (activeRecs.length === 0) return null;

  return (
    <div className={`mb-12 p-6 rounded-[22px] border transition-all duration-300 relative overflow-hidden ${
      isDarkMode 
        ? 'bg-gradient-to-br from-[#1E1B4B]/20 via-[#111827] to-[#111827] border-indigo-950/60' 
        : 'bg-gradient-to-br from-indigo-50/30 via-white to-white border-indigo-100'
    }`}>
      {/* Decorative glow mesh background */}
      <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="flex items-center gap-2 mb-4">
        <Star size={16} className="text-amber-500 fill-amber-500" />
        <h3 className={`text-[14px] font-bold uppercase tracking-wider ${
          isDarkMode ? 'text-indigo-400' : 'text-indigo-700'
        }`}>
          Recommended For Your Company
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {activeRecs.map((rec) => (
          <div 
            key={rec.id}
            className={`flex flex-col justify-between p-5 rounded-[16px] border transition-all ${
              isDarkMode 
                ? 'bg-[#1C2030]/40 border-indigo-950/40 hover:bg-[#1C2030]/60' 
                : 'bg-white border-indigo-50 hover:bg-[#FDFEFF]'
            }`}
          >
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex items-center justify-center w-8 h-8 rounded-[8px] border ${
                  isDarkMode ? 'bg-[#1A1E2E] border-indigo-900/40' : 'bg-indigo-50/50 border-indigo-100/50'
                }`}>
                  {renderIntegrationLogo(rec.icon, isDarkMode)}
                </div>
                <h4 className={`text-[14px] font-bold ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  {rec.name}
                </h4>
              </div>
              
              <p className={`text-[12.5px] leading-[1.6] ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {rec.tip}
              </p>
            </div>

            <button
              onClick={() => onConnectApp(rec.appId)}
              className={`mt-4 flex items-center justify-center gap-1 w-full py-2 text-[11px] font-bold rounded-[8px] transition-all cursor-pointer ${
                isDarkMode
                  ? 'bg-indigo-950/40 border border-indigo-900/50 text-indigo-300 hover:bg-indigo-900/40'
                  : 'bg-indigo-50/50 border border-indigo-100 text-indigo-700 hover:bg-indigo-50'
              }`}
            >
              Connect {rec.name} <ArrowRight size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

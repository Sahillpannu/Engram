'use client';

import React from 'react';
import { AnimatePresence } from 'framer-motion';
import IntegrationCard, { IntegrationApp } from './IntegrationCard';

interface ConnectedSectionProps {
  apps: IntegrationApp[];
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  isDarkMode: boolean;
  isMobile: boolean;
}

export default function ConnectedSection({
  apps,
  onConnect,
  onDisconnect,
  onToggleFavorite,
  isDarkMode,
  isMobile,
}: ConnectedSectionProps) {
  if (apps.length === 0) return null;

  return (
    <div className="mb-12">
      <div className="flex items-center gap-2 mb-5">
        <h2 className={`text-[17px] font-bold tracking-tight ${
          isDarkMode ? 'text-white' : 'text-gray-900'
        }`}>
          Connected Integrations
        </h2>
        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
          isDarkMode ? 'bg-[#1E293B] text-emerald-400' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {apps.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <AnimatePresence mode="popLayout">
          {apps.map((app) => (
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
      </div>
      
      <div className="w-full h-px mt-10 bg-gray-200/40 dark:bg-gray-800/40" />
    </div>
  );
}

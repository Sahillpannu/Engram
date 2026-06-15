'use client';

import React from 'react';
import { RefreshCw } from 'lucide-react';

interface IntegrationButtonProps {
  status: 'connected' | 'not_connected' | 'connecting' | 'error';
  onClick: (e: React.MouseEvent) => void;
  isDarkMode: boolean;
}

export default function IntegrationButton({
  status,
  onClick,
  isDarkMode,
}: IntegrationButtonProps) {
  const isConnected = status === 'connected';
  const isConnecting = status === 'connecting';
  const isError = status === 'error';

  if (isConnected) {
    return (
      <button
        onClick={onClick}
        className={`w-full h-9 flex items-center justify-center gap-1.5 text-[13px] font-semibold rounded-[10px] transition-colors cursor-pointer ${
          isDarkMode
            ? 'bg-[#1F2937] text-white hover:bg-[#374151]'
            : 'bg-[#F3F4F6] text-[#111827] hover:bg-gray-200'
        }`}
      >
        Manage
      </button>
    );
  }

  if (isConnecting) {
    return (
      <button
        disabled
        className={`w-full h-9 flex items-center justify-center gap-1.5 text-[13px] font-semibold rounded-[10px] opacity-60 cursor-not-allowed ${
          isDarkMode
            ? 'bg-[#1F2937] text-gray-400'
            : 'bg-[#F3F4F6] text-gray-500'
        }`}
      >
        <RefreshCw size={12} className="animate-spin" />
        Connecting...
      </button>
    );
  }

  if (isError) {
    return (
      <button
        onClick={onClick}
        className={`w-full h-9 flex items-center justify-center text-[13px] font-semibold rounded-[10px] border transition-colors cursor-pointer ${
          isDarkMode
            ? 'bg-[#7F1D1D]/20 border-[#991B1B]/40 text-red-400 hover:bg-[#7F1D1D]/40'
            : 'bg-[#FEF2F2] border-[#FCA5A5]/30 text-[#DC2626] hover:bg-[#FEE2E2]'
        }`}
      >
        Reconnect
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`w-full h-9 flex items-center justify-center text-[13px] font-semibold rounded-[10px] transition-all cursor-pointer hover:scale-[0.98] active:scale-95 ${
        isDarkMode
          ? 'bg-white text-gray-900 hover:bg-gray-100'
          : 'bg-[#111827] text-white hover:bg-gray-800'
      }`}
    >
      Connect
    </button>
  );
}

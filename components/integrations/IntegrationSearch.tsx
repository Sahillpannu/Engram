'use client';

import React from 'react';
import { Search } from 'lucide-react';

interface IntegrationSearchProps {
  value: string;
  onChange: (value: string) => void;
  isDarkMode: boolean;
}

export default function IntegrationSearch({
  value,
  onChange,
  isDarkMode,
}: IntegrationSearchProps) {
  return (
    <div className="relative w-full mb-6">
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <Search className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} size={20} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search apps, services, CRMs, calendars, analytics..."
        className={`w-full h-12 pl-12 pr-4 text-sm rounded-[14px] border outline-none transition-all ${
          isDarkMode 
            ? 'bg-[#111827] border-[#1F2937] text-white placeholder-gray-500 focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1]' 
            : 'bg-white border-[#E5E7EB] text-gray-950 placeholder-gray-400 focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1]'
        }`}
      />
    </div>
  );
}

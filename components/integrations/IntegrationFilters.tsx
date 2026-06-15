'use client';

import React from 'react';

type FilterType = 'all' | 'connected' | 'communication' | 'calendar' | 'documents' | 'engineering' | 'sales' | 'analytics' | 'payments';

interface IntegrationFiltersProps {
  activeFilter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
  isDarkMode: boolean;
}

const filters: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'connected', label: 'Connected' },
  { id: 'communication', label: 'Communication' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'documents', label: 'Documents' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'sales', label: 'Sales' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'payments', label: 'Payments' },
];

export default function IntegrationFilters({
  activeFilter,
  onSelectFilter,
  isDarkMode,
}: IntegrationFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-8 overflow-x-auto pb-1 custom-scrollbar">
      {filters.map((filter) => {
        const isActive = activeFilter === filter.id;
        
        return (
          <button
            key={filter.id}
            onClick={() => onSelectFilter(filter.id)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-all duration-150 whitespace-nowrap active:scale-95 ${
              isActive
                ? 'bg-[#6366F1] text-white shadow-sm shadow-[#6366F1]/20'
                : isDarkMode
                  ? 'bg-[#111827] border border-[#1F2937] text-gray-400 hover:text-white hover:bg-[#1F2937]'
                  : 'bg-white border border-[#E5E7EB] text-gray-600 hover:text-gray-900 hover:bg-[#F9FAFB]'
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

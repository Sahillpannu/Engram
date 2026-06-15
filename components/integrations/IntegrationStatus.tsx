'use client';

import React from 'react';

interface IntegrationStatusProps {
  status: 'connected' | 'not_connected' | 'connecting' | 'error';
}

export default function IntegrationStatus({ status }: IntegrationStatusProps) {
  if (status !== 'connected') return null;

  return (
    <div 
      className="absolute top-4 right-4 flex items-center justify-center w-5 h-5"
      title="Connected"
    >
      <span className="text-[12px] select-none cursor-default">🟢</span>
    </div>
  );
}

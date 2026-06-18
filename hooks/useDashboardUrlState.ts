'use client';

import { useCallback, useEffect, useState } from 'react';

export function useDashboardUrlState() {
  const [threadFromUrl, setThreadFromUrl] = useState<string | null>(null);
  const [dateFromUrl, setDateFromUrl] = useState<string | null>(null);
  const [workspaceFromUrl, setWorkspaceFromUrl] = useState<string | null>(null);

  const readFromUrl = useCallback(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setThreadFromUrl(params.get('thread'));
    setDateFromUrl(params.get('date'));
    setWorkspaceFromUrl(params.get('workspace'));
  }, []);

  useEffect(() => {
    readFromUrl();
    window.addEventListener('popstate', readFromUrl);
    return () => window.removeEventListener('popstate', readFromUrl);
  }, [readFromUrl]);

  const setUrlState = useCallback(
    (updates: { thread?: string | null; date?: string | null; workspace?: string | null }) => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      if (updates.thread !== undefined) {
        if (updates.thread) params.set('thread', updates.thread);
        else params.delete('thread');
      }
      if (updates.date !== undefined) {
        if (updates.date) params.set('date', updates.date);
        else params.delete('date');
      }
      if (updates.workspace !== undefined) {
        if (updates.workspace) params.set('workspace', updates.workspace);
        else params.delete('workspace');
      }
      const qs = params.toString();
      window.history.replaceState({}, '', qs ? `/dashboard?${qs}` : '/dashboard');
      readFromUrl();
    },
    [readFromUrl]
  );

  return { threadFromUrl, dateFromUrl, workspaceFromUrl, setUrlState };
}

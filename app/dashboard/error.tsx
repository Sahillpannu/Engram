'use client';

import ErrorBoundary from '@/components/dashboard/ErrorBoundary';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorBoundary fallbackTitle="Dashboard failed to load">
      <div style={{ padding: 40, textAlign: 'center' }}>
        <p>{error.message}</p>
        <button type="button" onClick={reset} style={{ marginTop: 16, padding: '8px 16px' }}>
          Retry
        </button>
      </div>
    </ErrorBoundary>
  );
}

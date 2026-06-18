'use client';

import ErrorBoundary from '@/components/dashboard/ErrorBoundary';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'Inter, system-ui, sans-serif', background: '#1A1B1E', color: '#F1F5F9' }}>
        <ErrorBoundary fallbackTitle="Engram encountered an unexpected error">
          <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <div style={{ textAlign: 'center', maxWidth: 420 }}>
              <h1 style={{ fontSize: 22, marginBottom: 8 }}>Something went wrong</h1>
              <p style={{ fontSize: 14, opacity: 0.75, marginBottom: 20 }}>{error.message}</p>
              <button
                type="button"
                onClick={reset}
                style={{
                  padding: '10px 18px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#34D399',
                  color: '#111',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reload app
              </button>
            </div>
          </div>
        </ErrorBoundary>
      </body>
    </html>
  );
}

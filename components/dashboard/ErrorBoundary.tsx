'use client';

import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  isDarkMode?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      const isDark = this.props.isDarkMode !== false;
      return (
        <div
          role="alert"
          style={{
            padding: '40px 24px',
            textAlign: 'center',
            color: isDark ? '#F1F5F9' : '#111827',
            backgroundColor: isDark ? '#141517' : '#F7F5F0',
            borderRadius: '12px',
            border: `1px solid ${isDark ? '#2A2B2E' : '#E5E7EB'}`,
            margin: '24px',
          }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 8px' }}>
            {this.props.fallbackTitle || 'Failed to load this view'}
          </h3>
          <p style={{ fontSize: '13px', opacity: 0.7, margin: '0 0 16px' }}>
            {this.state.error?.message || 'Something went wrong. Try refreshing.'}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: undefined })}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: isDark ? '#34D399' : '#3E5346',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Search, Mail, Calendar, Archive, PenLine, Sparkles, X } from 'lucide-react';

export type CommandAction = {
  id: string;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
  group: 'Navigation' | 'Email' | 'AI' | 'Search';
  run: () => void;
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onSearch: (query: string) => void;
  actions: CommandAction[];
}

export default function CommandPalette({
  open,
  onClose,
  isDarkMode,
  onSearch,
  actions,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = actions.filter(
    (a) =>
      !query ||
      a.label.toLowerCase().includes(query.toLowerCase()) ||
      a.hint?.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      } else if (e.key === 'Enter' && filtered[selected]) {
        e.preventDefault();
        if (query.length >= 2 && filtered.length === 0) {
          onSearch(query);
          onClose();
        } else {
          filtered[selected].run();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selected, query, onClose, onSearch]);

  if (!open) return null;

  const bg = isDarkMode ? '#241D18' : '#FFFDF9';
  const border = isDarkMode ? '#3A2F27' : '#E8DCCB';
  const text = isDarkMode ? '#F4E6D5' : '#2D2B26';
  const sub = isDarkMode ? '#C4B19C' : '#6B5B4B';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 'min(560px, 92vw)',
          backgroundColor: bg,
          border: `1px solid ${border}`,
          borderRadius: '24px',
          boxShadow: isDarkMode ? '0 30px 80px rgba(0,0,0,0.5)' : '0 30px 80px rgba(90,55,20,0.12)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', borderBottom: `1px solid ${border}` }}>
          <Search size={18} color={sub} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            placeholder="Search emails, events, or type a command…"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: text,
              fontSize: '15px',
            }}
          />
          <kbd style={{ fontSize: '11px', color: sub, border: `1px solid ${border}`, padding: '2px 6px', borderRadius: '4px' }}>Esc</kbd>
        </div>
        <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '8px' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: sub, fontSize: '13px' }}>
              {query.length >= 2 ? (
                <button
                  type="button"
                  onClick={() => { onSearch(query); onClose(); }}
                  style={{ background: 'none', border: 'none', color: isDarkMode ? '#F59E0B' : '#B45309', cursor: 'pointer', fontWeight: 600 }}
                >
                  Search for &quot;{query}&quot;
                </button>
              ) : (
                'No commands found'
              )}
            </div>
          ) : (
            filtered.map((action, i) => (
              <button
                key={action.id}
                type="button"
                onClick={() => { action.run(); onClose(); }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '16px',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  backgroundColor: i === selected ? (isDarkMode ? 'rgba(245,158,11,0.12)' : 'rgba(217,119,6,0.12)') : 'transparent',
                  color: text,
                }}
              >
                <span style={{ color: sub }}>{action.icon}</span>
                <span style={{ flex: 1, fontSize: '14px', fontWeight: 500 }}>{action.label}</span>
                {action.hint && <span style={{ fontSize: '12px', color: sub }}>{action.hint}</span>}
              </button>
            ))
          )}
        </div>
        <div style={{ padding: '10px 16px', borderTop: `1px solid ${border}`, fontSize: '11px', color: sub, display: 'flex', gap: '16px' }}>
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>⌘K toggle</span>
        </div>
      </div>
    </div>
  );
}

export function useCommandPaletteToggle(onToggle: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onToggle();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onToggle]);
}

export const defaultCommandIcons = {
  mail: <Mail size={16} />,
  calendar: <Calendar size={16} />,
  archive: <Archive size={16} />,
  compose: <PenLine size={16} />,
  ai: <Sparkles size={16} />,
  search: <Search size={16} />,
  close: <X size={16} />,
};

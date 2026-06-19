'use client';

import React, { useState, useRef } from 'react';
import { Plus, ArrowUp } from 'lucide-react';

interface PromptInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
  isDarkMode: boolean;
  isMobile?: boolean;
}

export default function PromptInput({ onSend, disabled, isDarkMode, isMobile = false }: PromptInputProps) {
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText('');
  };

  const handleAttachClick = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      alert(`📎 Connected file: "${file.name}" to your workspace.`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: '100%',
        padding: isMobile ? '12px 16px 16px' : '14px 20px 20px',
        backgroundColor: isDarkMode ? '#141517' : '#EFECE6',
        borderTop: isDarkMode ? '1px solid #2A2B2E' : '1px solid #DFDAD0',
      }}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        style={{ display: 'none' }} 
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          borderRadius: '999px',
          backgroundColor: isDarkMode ? '#202124' : '#FFFFFF',
          border: isFocused
            ? (isDarkMode ? '1.5px solid #4B5563' : '1.5px solid #9CA3AF')
            : (isDarkMode ? '1px solid #2A2B2E' : '1px solid #DDD9D0'),
          boxShadow: isFocused
            ? (isDarkMode ? '0 0 0 3px rgba(75,85,99,0.15)' : '0 0 0 3px rgba(0,0,0,0.06)')
            : (isDarkMode ? 'none' : '0 1px 4px rgba(0,0,0,0.06)'),
          transition: 'all 0.15s ease',
          padding: '9px 12px 9px 18px',
        }}
      >
        {/* Plus / Attach Button */}
        <button
          type="button"
          onClick={handleAttachClick}
          disabled={disabled}
          style={{
            background: 'none',
            border: 'none',
            color: isDarkMode ? '#475569' : '#9CA3AF',
            cursor: disabled ? 'not-allowed' : 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            opacity: disabled ? 0.5 : 1,
            transition: 'all 0.12s ease',
          }}
          onMouseEnter={(e) => {
            if (!disabled) {
              e.currentTarget.style.backgroundColor = isDarkMode ? '#334155' : '#F1F3F5';
              e.currentTarget.style.color = isDarkMode ? '#F8FAFC' : '#374151';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = isDarkMode ? '#475569' : '#9CA3AF';
          }}
        >
          <Plus size={19} />
        </button>

        {/* Input Field */}
        <input
          id="chat-prompt-input"
          type="text"
          placeholder={disabled ? 'Engram is thinking...' : 'Type your reply...'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          style={{
            flex: 1,
            backgroundColor: 'transparent',
            border: 'none',
            outline: 'none',
            color: isDarkMode ? '#F1F5F9' : '#111827',
            fontSize: '15px',
            fontFamily: 'Inter, sans-serif',
            padding: '6px 0',
            cursor: disabled ? 'not-allowed' : 'text',
          }}
        />

        {/* Send Button */}
        <button
          type="submit"
          disabled={!text.trim() || disabled}
          style={{
            width: '36px',
            height: '36px',
            background: text.trim() && !disabled
              ? (isDarkMode ? 'linear-gradient(135deg, #F97316, #EA580C)' : 'linear-gradient(135deg, #EA580C, #C2410C)')
              : (isDarkMode ? '#1E293B' : '#F1F3F5'),
            border: 'none',
            color: text.trim() && !disabled ? '#FFFFFF' : (isDarkMode ? '#334155' : '#CBD5E1'),
            cursor: !text.trim() || disabled ? 'not-allowed' : 'pointer',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease',
            boxShadow: text.trim() && !disabled
              ? (isDarkMode ? '0 2px 8px rgba(249, 115, 22, 0.25)' : '0 2px 8px rgba(234, 88, 12, 0.2)')
              : 'none',
            flexShrink: 0,
          }}
        >
          <ArrowUp size={16} style={{ strokeWidth: 2.5 }} />
        </button>
      </div>
    </form>
  );
}

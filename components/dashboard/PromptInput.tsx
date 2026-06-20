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
        backgroundColor: isDarkMode ? '#15181D' : '#FFFDF9',
        borderTop: isDarkMode ? '1px solid #2A2F37' : '1px solid #E8DCCB',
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
          backgroundColor: isDarkMode ? '#161B22' : '#FFFDF9',
          border: isFocused
            ? (isDarkMode ? '1.5px solid #F59E0B' : '1.5px solid #D97706')
            : (isDarkMode ? '1px solid #2A2F37' : '1px solid #E8DCCB'),
          boxShadow: isFocused
            ? (isDarkMode ? '0 0 0 3px rgba(245,158,11,0.15)' : '0 0 0 3px rgba(217,119,6,0.1)')
            : (isDarkMode ? 'none' : '0 8px 20px rgba(90,55,20,0.08)'),
          transition: 'all 0.3s ease',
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
            color: isDarkMode ? '#9AA3AE' : '#8E765F',
            cursor: disabled ? 'not-allowed' : 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            opacity: disabled ? 0.5 : 1,
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            if (!disabled) {
              e.currentTarget.style.backgroundColor = isDarkMode ? '#232A33' : '#F3ECE3';
              e.currentTarget.style.color = isDarkMode ? '#E5E7EB' : '#5E4D3D';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = isDarkMode ? '#9AA3AE' : '#8E765F';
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
            color: isDarkMode ? '#E5E7EB' : '#2D2B26',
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
              ? (isDarkMode ? '#F59E0B' : '#D97706')
              : (isDarkMode ? '#232A33' : '#F3ECE3'),
            border: text.trim() && !disabled ? 'none' : `1px solid ${isDarkMode ? '#2A2F37' : '#E8DCCB'}`,
            color: text.trim() && !disabled ? '#FFFFFF' : (isDarkMode ? '#68707D' : '#C3AB92'),
            cursor: !text.trim() || disabled ? 'not-allowed' : 'pointer',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            boxShadow: text.trim() && !disabled
              ? (isDarkMode ? '0 8px 18px rgba(245, 158, 11, 0.28)' : '0 8px 18px rgba(217, 119, 6, 0.22)')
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

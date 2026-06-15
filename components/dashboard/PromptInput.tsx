'use client';

import React, { useState, useRef } from 'react';
import { Mic, Paperclip, Send } from 'lucide-react';

interface PromptInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
  isDarkMode: boolean;
}

export default function PromptInput({ onSend, disabled, isDarkMode }: PromptInputProps) {
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText('');
  };

  const handleVoiceToggle = () => {
    if (disabled) return;
    setIsVoiceActive(!isVoiceActive);
  };

  const handleAttachClick = () => {
    if (disabled) return;
    alert('📎 Choose a document or image to connect to your neural workspace.');
  };

  const baseShadow = '0 4px 16px rgba(0, 0, 0, 0.03), 0 1px 3px rgba(0, 0, 0, 0.02)';
  const focusShadow = '0 0 0 1px #B88E10, 0 6px 20px rgba(184, 142, 16, 0.08)';

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: '100%',
        maxWidth: '800px',
        margin: '0 auto',
        padding: '0 20px 24px',
        backgroundColor: 'transparent',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 16px',
          borderRadius: '16px',
          backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
          boxShadow: isFocused ? '3px 3px 0px #000000' : '5px 5px 0px #000000',
          border: '3px solid #000000',
          transition: 'all 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)',
          position: 'relative',
          transform: isFocused ? 'translate(2px, 2px)' : 'none',
        }}
      >
        {/* Attach File Button */}
        <button
          type="button"
          onClick={handleAttachClick}
          disabled={disabled}
          style={{
            background: 'none',
            border: 'none',
            color: isDarkMode ? '#94A3B8' : '#64748B',
            cursor: disabled ? 'not-allowed' : 'pointer',
            padding: '8px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            if (!disabled) {
              e.currentTarget.style.color = isDarkMode ? '#F8FAFC' : '#1E293B';
              e.currentTarget.style.backgroundColor = isDarkMode ? '#334155' : '#F1F5F9';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = isDarkMode ? '#94A3B8' : '#64748B';
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <Paperclip size={18} />
        </button>

        {/* Input Text Box */}
        <input
          ref={inputRef}
          type="text"
          placeholder={disabled ? "Engram is scanning neural networks..." : "Ask Engram / Share what you are thinking..."}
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
            color: isDarkMode ? '#F8FAFC' : '#1E293B',
            fontSize: '16px',
            fontWeight: 500,
            fontFamily: 'Inter, sans-serif',
            padding: '12px 4px',
            width: '100%',
            cursor: disabled ? 'not-allowed' : 'text',
          }}
        />

        {/* Voice Dictation Button */}
        <button
          type="button"
          onClick={handleVoiceToggle}
          disabled={disabled}
          style={{
            background: 'none',
            border: 'none',
            color: isVoiceActive ? (isDarkMode ? '#F5C038' : '#B88E10') : (isDarkMode ? '#94A3B8' : '#64748B'),
            cursor: disabled ? 'not-allowed' : 'pointer',
            padding: '8px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
            backgroundColor: isVoiceActive ? (isDarkMode ? '#1E2019' : '#FEF9E6') : 'transparent',
          }}
          onMouseEnter={(e) => {
            if (!disabled && !isVoiceActive) {
              e.currentTarget.style.color = isDarkMode ? '#F8FAFC' : '#1E293B';
              e.currentTarget.style.backgroundColor = isDarkMode ? '#334155' : '#F1F5F9';
            }
          }}
          onMouseLeave={(e) => {
            if (!isVoiceActive) {
              e.currentTarget.style.color = isDarkMode ? '#94A3B8' : '#64748B';
              e.currentTarget.style.backgroundColor = 'transparent';
            }
          }}
        >
          <Mic size={18} />
        </button>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!text.trim() || disabled}
          style={{
            background: text.trim() && !disabled ? (isDarkMode ? '#1E2019' : '#FEF9E6') : 'none',
            border: text.trim() && !disabled ? '2px solid #000000' : '2px solid transparent',
            color: text.trim() && !disabled ? (isDarkMode ? '#F5C038' : '#000000') : '#94A3B8',
            cursor: !text.trim() || disabled ? 'not-allowed' : 'pointer',
            padding: '8px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease',
            boxShadow: text.trim() && !disabled ? '2px 2px 0px #000000' : 'none',
          }}
          onMouseEnter={(e) => {
            if (text.trim() && !disabled) {
              e.currentTarget.style.color = isDarkMode ? '#F5C038' : '#000000';
              e.currentTarget.style.backgroundColor = isDarkMode ? '#2A2E24' : '#FEF9E6';
              e.currentTarget.style.transform = 'translate(1px, 1px)';
              e.currentTarget.style.boxShadow = '1px 1px 0px #000000';
            }
          }}
          onMouseLeave={(e) => {
            if (text.trim() && !disabled) {
              e.currentTarget.style.color = isDarkMode ? '#F5C038' : '#000000';
              e.currentTarget.style.backgroundColor = isDarkMode ? '#1E2019' : '#FEF9E6';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '2px 2px 0px #000000';
            }
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </form>
  );
}

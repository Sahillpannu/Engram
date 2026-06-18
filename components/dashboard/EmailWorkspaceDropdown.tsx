'use client';

import React from 'react';
import { 
  Mail, 
  ChevronDown, 
  Inbox, 
  FileText, 
  Send, 
  AlertCircle, 
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import WorkspaceItem from './WorkspaceItem';
import { sidebarSectionLabelStyle } from './sidebarStyles';

interface EmailWorkspaceDropdownProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  activeWorkspace: string;
  onSelectWorkspace: (value: string) => void;
  isMobile?: boolean;
  isDarkMode?: boolean;
  inboxUnreadCount?: number;
  draftsCount?: number;
}

export default function EmailWorkspaceDropdown({
  isExpanded,
  onToggleExpand,
  activeWorkspace,
  onSelectWorkspace,
  isMobile = false,
  isDarkMode = true,
  inboxUnreadCount = 0,
  draftsCount = 0,
}: EmailWorkspaceDropdownProps) {
  const [isHovered, setIsHovered] = React.useState(false);

  const headerColor = isDarkMode ? '#BDBDBD' : '#615E56';
  const labelColor = isDarkMode ? '#475569' : '#9A958C';
  const hoverBg = isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

  const workspaceItems = [
    { label: 'Inbox', icon: Inbox, value: 'inbox', badgeCount: inboxUnreadCount },
    { label: 'Drafts', icon: FileText, value: 'drafts', badgeCount: draftsCount },
    { label: 'Sent', icon: Send, value: 'sent' },
    { label: 'Spam', icon: AlertCircle, value: 'spam' },
    { label: 'Trash', icon: Trash2, value: 'trash' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Top Level Folder Toggle */}
      <button
        onClick={onToggleExpand}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="transition-all duration-200 ease-in-out"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isMobile ? 'center' : 'flex-start',
          width: '100%',
          height: '46px',
          padding: isMobile ? '0' : '0 16px',
          borderRadius: '10px',
          backgroundColor: isHovered ? hoverBg : 'transparent',
          border: 'none',
          cursor: 'pointer',
          gap: '12px',
          outline: 'none',
          color: headerColor,
          userSelect: 'none',
        }}
      >
        <Mail
          size={20}
          style={{
            color: headerColor,
            flexShrink: 0,
          }}
        />
        {!isMobile && (
          <>
            <span
              style={{
                fontSize: '16px',
                fontWeight: 600,
                color: headerColor,
              }}
            >
              Email
            </span>
            <ChevronDown
              size={16}
              className="transition-transform duration-200 ease-in-out"
              style={{
                marginLeft: 'auto',
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                color: headerColor,
              }}
            />
          </>
        )}
      </button>

      {/* Collapsible Dropdown Content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                paddingTop: '6px',
                paddingBottom: '6px',
                paddingLeft: isMobile ? '0' : '8px',
              }}
            >
              {/* WORKSPACE Subheading */}
              {!isMobile && (
                <div
                  style={{
                    ...sidebarSectionLabelStyle(labelColor),
                    padding: '8px 12px 4px 12px',
                  }}
                >
                  Workspace
                </div>
              )}

              {/* Workspace Folder List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {workspaceItems.map((item) => (
                  <WorkspaceItem
                    key={item.value}
                    label={item.label}
                    icon={item.icon}
                    value={item.value}
                    isActive={activeWorkspace === item.value}
                    onClick={() => onSelectWorkspace(item.value)}
                    isMobile={isMobile}
                    isDarkMode={isDarkMode}
                    badgeCount={item.badgeCount}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

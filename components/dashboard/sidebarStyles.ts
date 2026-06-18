export function sidebarSectionLabelStyle(labelColor: string) {
  return {
    fontSize: '10px',
    fontWeight: 600,
    color: labelColor,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
  };
}

export function workspaceActiveStyle(isDarkMode: boolean, isActive: boolean) {
  if (!isActive) return { backgroundColor: 'transparent', border: '1px solid transparent' };
  return {
    backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.1)' : 'rgba(62, 83, 70, 0.1)',
    border: isDarkMode ? '1px solid rgba(16, 185, 129, 0.18)' : '1px solid rgba(62, 83, 70, 0.18)',
  };
}

export function workspaceActiveTextColor(isDarkMode: boolean, isActive: boolean) {
  if (!isActive) return isDarkMode ? '#94A3B8' : '#615E56';
  return isDarkMode ? '#34D399' : '#3E5346';
}

export function parseSenderDisplayName(from: string): string {
  const match = from.match(/^(.*?)\s*<.*?>/);
  if (match) {
    const name = match[1].replace(/['"]/g, '').trim();
    if (name) return name;
  }
  const emailOnly = from.match(/^[^\s@]+@[^\s@]+$/);
  if (emailOnly) {
    const local = from.split('@')[0];
    return local.replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return from.replace(/<.*?>/g, '').trim() || from;
}

export function isEmailUnread(labelIds?: string[]): boolean {
  return !!labelIds?.includes('UNREAD');
}

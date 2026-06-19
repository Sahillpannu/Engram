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
    backgroundColor: isDarkMode ? 'rgba(249, 115, 22, 0.12)' : 'rgba(249, 115, 22, 0.08)',
    border: isDarkMode ? '1px solid rgba(249, 115, 22, 0.25)' : '1px solid rgba(249, 115, 22, 0.3)',
  };
}

export function workspaceActiveTextColor(isDarkMode: boolean, isActive: boolean) {
  if (!isActive) return isDarkMode ? '#94A3B8' : '#615E56';
  return isDarkMode ? '#F97316' : '#EA580C';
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

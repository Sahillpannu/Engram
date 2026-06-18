export function extractEmailAddress(from: string): string {
  const match = from.match(/<([^>]+)>/);
  return (match?.[1] || from).trim().toLowerCase();
}

type GmailHeader = { name: string; value: string };

/** Extract common fields from Gmail API / Corsair DB payload.headers. */
export function parseGmailHeaders(headers: GmailHeader[] | undefined): {
  subject?: string;
  from?: string;
  to?: string;
  date?: string;
} {
  if (!headers?.length) return {};
  const map: Record<string, string> = {};
  for (const h of headers) {
    map[h.name.toLowerCase()] = h.value;
  }
  return {
    subject: map.subject,
    from: map.from,
    to: map.to,
    date: map.date,
  };
}

export type NormalizedGmailMessage = {
  id: string;
  subject: string;
  from: string;
  to: string;
  snippet: string;
  body: string;
  labelIds: string[];
  threadId?: string;
  receivedAt: Date;
};

/** Normalize Corsair gmail.db.messages.search rows (headers live under data.payload). */
export function normalizeGmailDbItem(item: {
  entity_id?: string;
  created_at?: string;
  labelIds?: string[];
  data?: {
    id?: string;
    subject?: string;
    from?: string;
    to?: string;
    date?: string;
    createdAt?: string;
    snippet?: string;
    body?: string;
    labelIds?: string[];
    threadId?: string;
    internalDate?: string;
    payload?: { headers?: GmailHeader[] };
  };
}): NormalizedGmailMessage | null {
  const d = item.data || {};
  const messageId = d.id || item.entity_id;
  if (!messageId) return null;

  const headers = parseGmailHeaders(d.payload?.headers);
  const labels = d.labelIds || item.labelIds || [];

  let receivedAt = new Date();
  if (d.internalDate) {
    const ms = parseInt(d.internalDate, 10);
    if (!isNaN(ms)) receivedAt = new Date(ms);
  } else {
    const rawDate = d.date || headers.date || d.createdAt || item.created_at;
    if (rawDate) {
      const parsed = new Date(rawDate);
      if (!isNaN(parsed.getTime())) receivedAt = parsed;
    }
  }

  return {
    id: messageId,
    subject: d.subject || headers.subject || "(No Subject)",
    from: d.from || headers.from || "Unknown Sender",
    to: d.to || headers.to || "",
    snippet: d.snippet || "",
    body: d.body || d.snippet || "",
    labelIds: labels,
    threadId: d.threadId || messageId,
    receivedAt,
  };
}

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

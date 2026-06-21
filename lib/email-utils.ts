import { decodeEmailBody, type ParsedAttachment } from "./email";

export function extractEmailAddress(from: string): string {
  const match = from.match(/<([^>]+)>/);
  return (match?.[1] || from).trim().toLowerCase();
}

type GmailHeader = { name?: string; value?: string };

/** Extract common fields from Gmail API / Corsair DB payload.headers. */
export function parseGmailHeaders(headers: GmailHeader[] | undefined): {
  subject?: string;
  from?: string;
  to?: string;
  cc?: string;
  date?: string;
} {
  if (!headers?.length) return {};
  const map: Record<string, string> = {};
  for (const h of headers) {
    if (!h.name) continue;
    map[h.name.toLowerCase()] = h.value || "";
  }
  return {
    subject: map.subject,
    from: map.from,
    to: map.to,
    cc: map.cc,
    date: map.date,
  };
}

export type NormalizedGmailMessage = {
  id: string;
  subject: string;
  from: string;
  to: string;
  cc: string;
  snippet: string;
  body: string;
  textBody: string;
  htmlBody: string;
  attachments: ParsedAttachment[];
  labelIds: string[];
  threadId?: string;
  receivedAt: Date;
};

type GmailMessageFields = {
  id?: string;
  subject?: string;
  from?: string;
  to?: string;
  cc?: string;
  date?: string;
  createdAt?: string;
  snippet?: string;
  body?: string;
  textBody?: string;
  htmlBody?: string;
  attachments?: ParsedAttachment[];
  labelIds?: string[];
  threadId?: string;
  internalDate?: string;
  payload?: { headers?: GmailHeader[] };
};

export function parseReceivedAt(
  d: GmailMessageFields,
  headers: ReturnType<typeof parseGmailHeaders>,
  fallbackCreated?: string
): Date {
  if (d.internalDate) {
    const ms = parseInt(String(d.internalDate), 10);
    if (!isNaN(ms)) return new Date(ms);
  }
  const rawDate = d.date || headers.date || d.createdAt || fallbackCreated;
  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

/** True when Corsair DB row is missing headers and needs gmail.api.messages.get. */
export function needsGmailHydration(msg: NormalizedGmailMessage): boolean {
  return (
    !msg.from ||
    msg.from === "Unknown Sender" ||
    !msg.subject ||
    msg.subject === "No Subject"
  );
}

/** Normalize a gmail.api.messages.get response (headers under payload). */
export function normalizeGmailApiDetail(
  detail: GmailMessageFields & { id: string },
  fallbackCreated?: string
): NormalizedGmailMessage {
  const headers = parseGmailHeaders(detail.payload?.headers);
  const labels = detail.labelIds || [];

  return {
    id: detail.id,
    subject: detail.subject || headers.subject || "No Subject",
    from: detail.from || headers.from || "Unknown Sender",
    to: detail.to || headers.to || "",
    cc: detail.cc || headers.cc || "",
    snippet: detail.snippet || "",
    body: detail.body || detail.snippet || "",
    textBody: detail.textBody || "",
    htmlBody: detail.htmlBody || "",
    attachments: Array.isArray(detail.attachments) ? detail.attachments : [],
    labelIds: labels,
    threadId: detail.threadId || detail.id,
    receivedAt: parseReceivedAt(detail, headers, fallbackCreated),
  };
}

/** Normalize Corsair gmail.db.messages.search rows (headers live under data.payload). */
export function normalizeGmailDbItem(item: {
  entity_id?: string;
  created_at?: string;
  labelIds?: string[];
  data?: GmailMessageFields;
}): NormalizedGmailMessage | null {
  const d = item.data || {};
  const messageId = d.id || item.entity_id;
  if (!messageId) return null;

  const headers = parseGmailHeaders(d.payload?.headers);
  const labels = d.labelIds || item.labelIds || [];

  return {
    id: messageId,
    subject: d.subject || headers.subject || "No Subject",
    from: d.from || headers.from || "Unknown Sender",
    to: d.to || headers.to || "",
    cc: d.cc || headers.cc || "",
    snippet: d.snippet || "",
    body: d.body || d.snippet || "",
    textBody: d.textBody || "",
    htmlBody: d.htmlBody || "",
    attachments: Array.isArray(d.attachments) ? d.attachments : [],
    labelIds: labels,
    threadId: d.threadId || messageId,
    receivedAt: parseReceivedAt(d, headers, item.created_at),
  };
}

type GmailTenantRunner = {
  run: (
    operation: string,
    params: Record<string, unknown>
  ) => Promise<{ success: boolean; data?: unknown }>;
};

/** Fetch metadata from Gmail API when DB rows lack subject/from headers. */
export async function hydrateGmailMessage(
  tenant: GmailTenantRunner,
  msg: NormalizedGmailMessage
): Promise<NormalizedGmailMessage> {
  if (!needsGmailHydration(msg)) return msg;

  try {
    const result = await tenant.run("gmail.api.messages.get", {
      userId: "me",
      id: msg.id,
      format: "full",
    });

    if (!result.success || !result.data || typeof result.data !== "object") {
      return msg;
    }

    const detail = result.data as GmailMessageFields & { id?: string };
    const decoded = decodeEmailBody(detail as unknown as Parameters<typeof decodeEmailBody>[0]);
    const hydrated = normalizeGmailApiDetail(
      { ...detail, id: detail.id || msg.id },
      msg.receivedAt.toISOString()
    );

    return {
      ...hydrated,
      snippet: hydrated.snippet || msg.snippet,
      body: decoded.htmlBody || decoded.textBody || hydrated.body || msg.body || msg.snippet,
      textBody: decoded.textBody || hydrated.textBody || msg.textBody,
      htmlBody: decoded.htmlBody || hydrated.htmlBody || msg.htmlBody,
      attachments: decoded.attachments.length ? decoded.attachments : hydrated.attachments,
      labelIds: hydrated.labelIds.length ? hydrated.labelIds : msg.labelIds,
    };
  } catch {
    return msg;
  }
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

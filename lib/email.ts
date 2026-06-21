export interface GmailPart {
  mimeType?: string;
  filename?: string;
  body?: {
    data?: string;
    size?: number;
    attachmentId?: string;
  };
  headers?: Array<{ name?: string; value?: string }>;
  parts?: GmailPart[];
}

export type GmailPayload = GmailPart;

export interface GmailMessage {
  body?: string;
  snippet?: string;
  payload?: GmailPayload;
  rawPayload?: { payload?: GmailPayload };
}

export interface ParsedAttachment {
  filename: string;
  mimeType: string;
  attachmentId: string;
  size: number;
  contentId?: string;
  inline: boolean;
}

export interface DecodedEmailBody {
  content: string;
  isHtml: boolean;
  textBody: string;
  htmlBody: string;
  attachments: ParsedAttachment[];
}

export function decodeBase64Url(data: string): string {
  // Convert Base64URL to standard Base64
  let base64 = data.replace(/-/g, "+").replace(/_/g, "/");
  // Pad the base64 string with '=' if necessary
  while (base64.length % 4) {
    base64 += "=";
  }
  try {
    return Buffer.from(base64, "base64").toString("utf-8");
  } catch {
    return "";
  }
}

function getPartHeader(part: GmailPart, headerName: string): string {
  const headers = Array.isArray(part.headers) ? part.headers : [];
  return (
    headers.find((h) => h?.name?.toLowerCase() === headerName.toLowerCase())?.value || ""
  );
}

function normalizeContentId(value: string): string {
  const trimmed = value.trim();
  const withoutBrackets = trimmed.replace(/^<|>$/g, "");
  return withoutBrackets.replace(/^cid:/i, "");
}

export function decodeEmailBody(email: GmailMessage): DecodedEmailBody {
  const rawPayload = email.payload || email.rawPayload?.payload;

  if (!rawPayload) {
    const bodyContent = email.body || email.snippet || "";
    const isHtml = /<[a-z][\s\S]*>/i.test(bodyContent);
    return {
      content: bodyContent,
      isHtml,
      textBody: isHtml ? "" : bodyContent,
      htmlBody: isHtml ? bodyContent : "",
      attachments: [],
    };
  }

  const htmlBodies: string[] = [];
  const textBodies: string[] = [];
  const attachments: ParsedAttachment[] = [];

  function maybePushAttachment(part: GmailPart) {
    const attachmentId = part.body?.attachmentId;
    if (!attachmentId) return;
    const filename = part.filename || "";
    const disposition = getPartHeader(part, "Content-Disposition").toLowerCase();
    const contentIdRaw = getPartHeader(part, "Content-ID");
    const inline = disposition.includes("inline") || Boolean(contentIdRaw);
    attachments.push({
      filename,
      mimeType: part.mimeType || "application/octet-stream",
      attachmentId,
      size: Number(part.body?.size || 0),
      contentId: contentIdRaw ? normalizeContentId(contentIdRaw) : undefined,
      inline,
    });
  }

  function decodeInlineBody(part: GmailPart) {
    if (!part.body?.data) return;
    const decoded = decodeBase64Url(part.body.data);
    if (!decoded) return;
    if (part.mimeType === "text/html") htmlBodies.push(decoded);
    if (part.mimeType === "text/plain") textBodies.push(decoded);
  }

  function traverseParts(part: GmailPart) {
    decodeInlineBody(part);
    maybePushAttachment(part);
    if (Array.isArray(part.parts)) {
      for (const child of part.parts) {
        traverseParts(child);
      }
    }
  }

  traverseParts(rawPayload);

  const htmlBody = htmlBodies.join("\n").trim();
  const textBody = textBodies.join("\n").trim();
  if (htmlBody) {
    return {
      content: htmlBody,
      isHtml: true,
      textBody,
      htmlBody,
      attachments,
    };
  }
  if (textBody) {
    return {
      content: textBody,
      isHtml: false,
      textBody,
      htmlBody: "",
      attachments,
    };
  }

  const fallback = email.body || email.snippet || "";
  const isHtmlFallback = /<[a-z][\s\S]*>/i.test(fallback);
  return {
    content: fallback,
    isHtml: isHtmlFallback,
    textBody: isHtmlFallback ? "" : fallback,
    htmlBody: isHtmlFallback ? fallback : "",
    attachments,
  };
}

export async function resolveInlineCidImages(
  htmlBody: string,
  attachments: ParsedAttachment[],
  fetchAttachmentData: (
    attachmentId: string
  ) => Promise<{ data?: string } | null>
): Promise<string> {
  if (!htmlBody || !attachments.length) return htmlBody;

  let resolvedHtml = htmlBody;
  const inlineAttachments = attachments.filter((att) => att.inline && att.contentId && att.attachmentId);

  for (const attachment of inlineAttachments) {
    const fetched = await fetchAttachmentData(attachment.attachmentId);
    const rawData = fetched?.data;
    if (!rawData) continue;
    const b64 = rawData.replace(/-/g, "+").replace(/_/g, "/");
    const mimeType = attachment.mimeType || "application/octet-stream";
    const cid = attachment.contentId!;
    const dataUrl = `data:${mimeType};base64,${b64}`;
    const cidPattern = new RegExp(`(["'])cid:${cid}\\1`, "gi");
    resolvedHtml = resolvedHtml.replace(cidPattern, `$1${dataUrl}$1`);
  }

  return resolvedHtml;
}

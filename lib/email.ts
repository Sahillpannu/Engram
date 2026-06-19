interface GmailPart {
  mimeType?: string;
  body?: {
    data?: string;
  };
  parts?: GmailPart[];
}

interface GmailMessage {
  body?: string;
  snippet?: string;
  payload?: {
    mimeType?: string;
    body?: {
      data?: string;
    };
    parts?: GmailPart[];
  };
  rawPayload?: any;
}

function decodeBase64Url(data: string): string {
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

export function decodeEmailBody(email: GmailMessage): { content: string; isHtml: boolean } {
  // 1. Resolve raw Gmail payload structure
  const rawPayload = email.payload || email.rawPayload?.payload;

  if (!rawPayload) {
    // If no payload is available, check if the email has a parsed body
    const bodyContent = email.body || email.snippet || "";
    const isHtml = /<[a-z][\s\S]*>/i.test(bodyContent);
    return { content: bodyContent, isHtml };
  }

  let htmlBody = "";
  let textBody = "";

  function traverseParts(part: GmailPart) {
    if (part.mimeType === "text/html" && part.body?.data) {
      htmlBody = decodeBase64Url(part.body.data);
    } else if (part.mimeType === "text/plain" && part.body?.data) {
      textBody = decodeBase64Url(part.body.data);
    }

    if (part.parts?.length) {
      for (const p of part.parts) {
        traverseParts(p);
      }
    }
  }

  // Check top-level payload mimeType
  if (rawPayload.mimeType === "text/html" && rawPayload.body?.data) {
    htmlBody = decodeBase64Url(rawPayload.body.data);
  } else if (rawPayload.mimeType === "text/plain" && rawPayload.body?.data) {
    textBody = decodeBase64Url(rawPayload.body.data);
  }

  // Traverse nested parts recursively
  if (rawPayload.parts?.length) {
    for (const p of rawPayload.parts) {
      traverseParts(p);
    }
  }

  if (htmlBody) {
    return { content: htmlBody, isHtml: true };
  }
  if (textBody) {
    return { content: textBody, isHtml: false };
  }

  // Fallback to body content or snippet
  const fallback = email.body || email.snippet || "";
  const isHtmlFallback = /<[a-z][\s\S]*>/i.test(fallback);
  return { content: fallback, isHtml: isHtmlFallback };
}

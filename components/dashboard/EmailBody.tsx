import React from "react";
import DOMPurify from "isomorphic-dompurify";
import { decodeEmailBody } from "@/lib/email";

interface EmailBodyProps {
  email: {
    snippet?: string;
    body?: string;
    textBody?: string;
    htmlBody?: string;
    payload?: unknown;
    rawPayload?: unknown;
  };
  colors: {
    text: string;
  };
  isDarkMode: boolean;
}

export function EmailBody({ email, colors }: EmailBodyProps) {
  const decoded = decodeEmailBody(email);
  const htmlBody = email.htmlBody || decoded.htmlBody;
  const textBody = email.textBody || decoded.textBody || email.body || email.snippet || "";

  if (htmlBody) {
    const sanitizedHtml = DOMPurify.sanitize(htmlBody, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ["script"],
      FORBID_ATTR: ["onerror", "onload", "onclick"],
    });
    return (
      <div
        className="email-body"
        style={{ color: colors.text }}
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />
    );
  }

  return (
    <pre
      style={{
        fontSize: "14px",
        color: colors.text,
        lineHeight: "1.6",
        whiteSpace: "pre-wrap",
        margin: 0,
        wordBreak: "break-word",
      }}
    >
      {textBody}
    </pre>
  );
}
export default EmailBody;

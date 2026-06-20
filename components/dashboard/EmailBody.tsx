import React, { useRef, useEffect } from "react";
import { decodeEmailBody } from "@/lib/email";

interface EmailBodyProps {
  email: {
    snippet?: string;
    body?: string;
    payload?: any;
    rawPayload?: any;
  };
  colors: {
    text: string;
  };
  isDarkMode: boolean;
}

export function EmailBody({ email, colors, isDarkMode }: EmailBodyProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { content, isHtml } = decodeEmailBody(email);

  useEffect(() => {
    if (!isHtml) return;

    const iframe = iframeRef.current;
    if (!iframe) return;

    const updateHeight = () => {
      if (iframe && iframe.contentWindow) {
        try {
          const doc = iframe.contentDocument || iframe.contentWindow.document;
          if (doc && doc.body) {
            // Set styles inside iframe for premium look and smooth scrolling
            doc.body.style.margin = "0";
            doc.body.style.padding = "0";
            doc.body.style.fontFamily = "system-ui, -apple-system, sans-serif";
            doc.body.style.color = colors.text;
            doc.body.style.backgroundColor = "transparent";
            doc.body.style.overflow = "hidden";
            doc.body.style.wordBreak = "break-word";

            const height = doc.body.scrollHeight || doc.documentElement.scrollHeight;
            iframe.style.height = `${height + 16}px`; // Small buffer for rendering
          }
        } catch (e) {
          // Ignore cross-origin error, though srcDoc should be fine
        }
      }
    };

    // Initial resize on load
    updateHeight();

    // Use ResizeObserver inside iframe body if possible
    let observer: ResizeObserver | null = null;
    try {
      const doc = iframe.contentDocument || (iframe.contentWindow ? iframe.contentWindow.document : null);
      if (doc && doc.body) {
        observer = new ResizeObserver(() => {
          updateHeight();
        });
        observer.observe(doc.body);
      }
    } catch (e) {}

    // Fallback polling for dynamically loaded content/images
    const timers = [100, 300, 800, 1500, 3000].map((ms) =>
      setTimeout(updateHeight, ms)
    );

    return () => {
      if (observer) {
        observer.disconnect();
      }
      timers.forEach(clearTimeout);
    };
  }, [content, isHtml, colors.text]);

  if (isHtml) {
    // Process HTML inside iframe: wrap with standard CSS and target link tabs
    const processedHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              color: ${colors.text};
              background-color: transparent;
              font-family: system-ui, -apple-system, sans-serif;
              font-size: 14px;
              line-height: 1.6;
              margin: 0;
              padding: 0;
              word-break: break-word;
            }
            a {
              color: ${isDarkMode ? "#F59E0B" : "#B45309"};
              text-decoration: underline;
            }
            img {
              max-width: 100%;
              height: auto;
              border-radius: 6px;
            }
            /* Basic layout reset for emails */
            table {
              max-width: 100% !important;
            }
          </style>
          <base target="_blank">
        </head>
        <body>
          ${content}
        </body>
      </html>
    `;

    return (
      <iframe
        ref={iframeRef}
        srcDoc={processedHtml}
        style={{
          width: "100%",
          height: "200px", // Initial placeholder height
          border: "none",
          backgroundColor: "transparent",
          overflow: "hidden",
          display: "block",
        }}
        sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin"
        title="Email Body Content"
      />
    );
  }

  return (
    <div
      style={{
        fontSize: "15px",
        color: colors.text,
        lineHeight: "1.7",
        whiteSpace: "pre-wrap",
        padding: "8px 0",
        wordBreak: "break-word",
      }}
    >
      {content}
    </div>
  );
}
export default EmailBody;

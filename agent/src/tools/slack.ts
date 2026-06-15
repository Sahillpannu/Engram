import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Search Slack ──────────────────────────────────────────────────────────────

export const searchSlack = tool(
  async ({ query, channel, tenant_id }) => {
    return corsairRun(tenant_id, "slack.db.messages.search", {
      query,
      ...(channel ? { channel } : {}),
    });
  },
  {
    name: "search_slack",
    description:
      "Search Slack messages across channels. " +
      "Use to find decisions made in Slack or context from team conversations.",
    schema: z.object({
      query: z.string().describe("Search query string"),
      channel: z
        .string()
        .optional()
        .describe("Optional channel name to restrict the search"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Post to Slack ─────────────────────────────────────────────────────────────

export const postToSlack = tool(
  async ({ channel, message, thread_ts, tenant_id }) => {
    return corsairRun(tenant_id, "slack.api.messages.post", {
      channel,
      message,
      ...(thread_ts ? { thread_ts } : {}),
    });
  },
  {
    name: "post_to_slack",
    description:
      "Post a message to a Slack channel. " +
      "Use to notify the team about completed tasks or share summaries.",
    schema: z.object({
      channel: z.string().describe("Slack channel name (without #)"),
      message: z.string().describe("Message text to post"),
      thread_ts: z
        .string()
        .optional()
        .describe("Thread timestamp to reply in an existing thread"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

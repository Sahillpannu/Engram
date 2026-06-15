import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Create issue ──────────────────────────────────────────────────────────────

export const createIssue = tool(
  async ({ title, description, assignee, priority = "medium", tenant_id }) => {
    return corsairRun(tenant_id, "linear.api.issues.create", {
      title,
      description,
      ...(assignee ? { assignee } : {}),
      priority,
    });
  },
  {
    name: "create_issue",
    description:
      "Create a Linear issue or task. " +
      "Use when a meeting decision or action item needs to be tracked.",
    schema: z.object({
      title: z.string().describe("Issue title"),
      description: z.string().describe("Detailed description of the issue"),
      assignee: z
        .string()
        .optional()
        .describe("Email or username of the assignee"),
      priority: z
        .enum(["urgent", "high", "medium", "low", "no_priority"])
        .optional()
        .default("medium")
        .describe("Issue priority level"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── List issues ───────────────────────────────────────────────────────────────

export const listIssues = tool(
  async ({ assignee, status, tenant_id }) => {
    return corsairRun(tenant_id, "linear.db.issues.list", {
      ...(assignee ? { assignee } : {}),
      ...(status ? { status } : {}),
    });
  },
  {
    name: "list_issues",
    description:
      "List Linear issues filtered by assignee or status. " +
      "Use to check what tasks are open or assigned to someone.",
    schema: z.object({
      assignee: z
        .string()
        .optional()
        .describe("Filter by assignee email or username"),
      status: z
        .string()
        .optional()
        .describe("Filter by status (e.g. 'in_progress', 'todo', 'done')"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

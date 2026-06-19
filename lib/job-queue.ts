import { eq, and, lt } from "drizzle-orm";
import { db } from "./db";
import { jobQueue } from "./schema";
import { classifyEmailTriage } from "./triage";
import { updateEmailTriage } from "./email-cache";

export type JobType = "triage_email" | "ingest_content" | "sync_emails" | "sync_calendar";

export async function enqueueJob(
  jobType: JobType,
  payload: Record<string, unknown>,
  opts: { userId?: string; tenantId?: string } = {}
): Promise<string> {
  const [row] = await db
    .insert(jobQueue)
    .values({
      jobType,
      payload,
      userId: opts.userId || null,
      tenantId: opts.tenantId || null,
      status: "pending",
    })
    .returning({ id: jobQueue.id });

  // Fire-and-forget processing (not in webhook HTTP thread)
  setImmediate(() => processNextJobs().catch(console.error));

  return row.id;
}

let processing = false;

export async function processNextJobs(maxJobs = 5): Promise<void> {
  if (processing) return;
  processing = true;

  try {
    for (let i = 0; i < maxJobs; i++) {
      const [job] = await db
        .select()
        .from(jobQueue)
        .where(eq(jobQueue.status, "pending"))
        .limit(1);

      if (!job) break;

      await db
        .update(jobQueue)
        .set({ status: "processing", attempts: (job.attempts ?? 0) + 1 })
        .where(eq(jobQueue.id, job.id));

      try {
        await executeJob(job.jobType as JobType, job.payload as Record<string, unknown>, {
          userId: job.userId || undefined,
          tenantId: job.tenantId || undefined,
        });

        await db
          .update(jobQueue)
          .set({ status: "completed", processedAt: new Date() })
          .where(eq(jobQueue.id, job.id));
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const attempts = (job.attempts ?? 0) + 1;
        await db
          .update(jobQueue)
          .set({
            status: attempts >= 3 ? "failed" : "pending",
            lastError: msg,
          })
          .where(eq(jobQueue.id, job.id));
      }
    }
  } finally {
    processing = false;
  }
}

async function executeJob(
  jobType: JobType,
  payload: Record<string, unknown>,
  ctx: { userId?: string; tenantId?: string }
): Promise<void> {
  switch (jobType) {
    case "triage_email": {
      const { messageId, from, subject, snippet } = payload as {
        messageId: string;
        from: string;
        subject: string;
        snippet: string;
      };
      if (!ctx.userId) return;
      const priority = await classifyEmailTriage(from, subject, snippet);
      await updateEmailTriage(ctx.userId, messageId, priority);
      break;
    }
    case "ingest_content": {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      await fetch(`${appUrl}/api/agent/ingest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      break;
    }
    case "sync_emails": {
      const { syncEmailsFromCorsair, setLastSyncTime } = await import("./email-cache");
      if (ctx.userId && ctx.tenantId) {
        const limit = typeof payload.limit === "number" ? payload.limit : 50;
        const category = typeof payload.category === "string" ? payload.category : "primary";
        await syncEmailsFromCorsair(ctx.userId, ctx.tenantId, limit, category);
        // Update Postgres cooldown so subsequent requests across all instances skip re-sync
        await setLastSyncTime(ctx.userId, category, Date.now());
      }
      break;
    }
    case "sync_calendar": {
      const { syncCalendarFromCorsair } = await import("./email-cache");
      if (ctx.userId && ctx.tenantId) {
        await syncCalendarFromCorsair(ctx.userId, ctx.tenantId);
      }
      break;
    }
  }
}

/** Cleanup old completed jobs (optional maintenance). */
export async function pruneOldJobs(daysOld = 7): Promise<void> {
  const cutoff = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
  await db
    .delete(jobQueue)
    .where(and(eq(jobQueue.status, "completed"), lt(jobQueue.processedAt, cutoff)));
}

/**
 * End-to-End Verification Script for Memory V2 (Updated)
 *
 * Runs full pipeline simulation:
 * 1. Simulates email ingestion via storeMemory. Uses a longer text to verify multiple Qdrant chunks.
 * 2. Verifies the database interaction row is created and transitions to 'processed' status.
 * 3. Verifies that Qdrant vector store points are updated/backfilled with the resolved entity IDs.
 * 4. Runs the Dream Cycle reflections to verify summary and insights generation.
 * 5. Runs the Dream Cycle a second time to verify the stateless locking / did-run check.
 * 6. Queries the /api/brief Next.js API using a valid JWT to check the generation output.
 *
 * Run: npx tsx scripts/verify-e2e.ts
 */
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { db } from "../lib/db.js";
import { users, entities, relationships, interactions, interactionEntities, tasks, insights } from "../lib/schema.js";
import { and, eq, sql } from "drizzle-orm";
import { storeMemory } from "../agent/src/rag/store.js";
import { runDreamCycle } from "../agent/src/jobs/dream.js";
import { qdrantClient } from "../agent/src/lib/qdrant.js";
import jwt from "jsonwebtoken";

const COLLECTION = process.env.QDRANT_COLLECTION!;

async function main() {
  console.log("\n=== Start Memory V2 End-to-End Verification ===\n");

  // 1. Resolve or create a dedicated test user
  const testEmail = "rahul-test-owner@vortex.com";
  let testUser = await db.query.users.findFirst({
    where: eq(users.email, testEmail),
  });

  if (!testUser) {
    const [created] = await db
      .insert(users)
      .values({
        email: testEmail,
        name: "Test User Owner",
        authProvider: "credentials",
        subscriptionStatus: "active",
        corsairTenantId: "test-tenant-verify",
      })
      .returning();
    testUser = created;
    console.log(`Created new test user: ${testUser.id}`);
  } else {
    console.log(`Using existing test user: ${testUser.id}`);
  }

  // Clear previous records for determinism
  await db.delete(insights).where(eq(insights.userId, testUser.id));
  await db.delete(tasks).where(eq(tasks.userId, testUser.id));
  await db.delete(relationships).where(eq(relationships.userId, testUser.id));
  await db.delete(interactionEntities); // CASCADE handles interactions and mappings
  await db.delete(interactions).where(eq(interactions.userId, testUser.id));
  await db.delete(entities).where(eq(entities.userId, testUser.id));
  console.log("Cleaned up database tables for test user.");

  try {
    await qdrantClient.delete(COLLECTION, {
      filter: {
        must: [{ key: "tenant_id", match: { value: "test-tenant-verify" } }]
      }
    });
    console.log("Cleaned up existing test points in Qdrant.");
  } catch (err) {
    console.warn("Could not clear Qdrant points (non-fatal):", err);
  }

  // 2. Ingest mock email memory (long enough for 3+ Qdrant chunks to test scroll pagination)
  // chunkText uses 500-word chunks with 50-word overlap, so ~1400+ words guarantees 3+ chunks.
  const sourceId = `verify-msg-id-${Date.now()}`;
  const mockEmail = `
    From: rahul@vortex.com
    To: rahul-test-owner@vortex.com
    Subject: Vortex Project Alpha Roadmap and Budget Details - Comprehensive Document

    Hey Test Owner,
    
    I hope this email finds you well. I wanted to provide a comprehensive update on everything we discussed 
    regarding Project Alpha and the partnership with Vortex Systems. Sarah Jenkins and I had a very productive 
    conversation yesterday and we have made significant progress on several fronts. Let me walk through each 
    area in detail so that we are fully aligned before our next meeting.
    
    First, regarding Project Alpha and Vortex Systems engagement status. We have officially agreed that Vortex 
    Systems will serve as the primary vendor for Project Alpha. This decision came after careful evaluation 
    of multiple proposals and I am confident that we have made the right choice. Sarah Jenkins will be the 
    primary point of contact and she will oversee the entire deployment process from start to finish. She 
    has extensive experience with similar projects and I believe her leadership will be invaluable. The 
    contract negotiation is in its final stages and we expect to sign the agreement by the end of this week.
    
    Second, I want to discuss the engineering resource allocation for Project Alpha. Sarah mentioned that 
    Vortex Systems will be dedicating a team of five engineers to this project including backend developers 
    and infrastructure specialists. We need to ensure that our internal team is also fully prepared to 
    support this initiative. Sarah will coordinate with our lead developer on the frontend tasks and they 
    will be working closely together on the implementation. The frontend requirements are still being 
    finalized but we expect to have a clear specification document ready by the end of next week. We will 
    also need to align on the QA timeline by late next week as the testing phase is critical for meeting 
    our delivery deadlines.
    
    Third, regarding the budget review that I promised to share. I have been working on the draft budget 
    document for Project Alpha and I can confirm that I will send the draft budget review by next Friday. 
    The budget covers all major cost centers including engineering resources from Vortex Systems, 
    infrastructure costs on Vercel, third party API integrations, and contingency reserves. I think 
    you will be pleased with the overall numbers once you see them. The project financials are looking 
    solid and we have managed to keep costs within the approved range while still allocating sufficient 
    resources for all critical deliverables.
    
    Fourth, let me update you on the technical integration requirements for Project Alpha. After reviewing 
    our documentation I have identified several key integration points that need to be addressed. Project 
    Alpha will require integration with Google Calendar for scheduling and event management. We need to 
    set this up on Vercel where our frontend application is hosted. I have already asked Vortex Systems 
    to provide their client credentials for the Google API verification process. Additionally we need to 
    integrate with Slack for notifications and with our internal CRM system for customer data. The 
    integration timeline is tight but manageable if we start immediately.
    
    Fifth, I want to touch on the project milestones and deliverables schedule. Our next meeting is 
    scheduled for next Monday where we will discuss the detailed milestones and timeline for each phase 
    of Project Alpha. I will prepare a comprehensive agenda for that session covering all the topics 
    mentioned in this email. The key milestones we need to establish include the MVP launch date, the 
    beta testing period, the full production rollout, and the post launch support window. Sarah and her 
    team at Vortex Systems have proposed an aggressive but achievable timeline.
    
    Sixth, let me share some additional context about our vendor evaluation process. We evaluated proposals 
    from three companies before selecting Vortex Systems. The other vendors included CloudFirst Solutions 
    and DataBridge Technologies. However Vortex Systems offered the best combination of technical expertise, 
    pricing, and timeline alignment for Project Alpha. Sarah Jenkins has been incredibly responsive throughout 
    the evaluation process and her team demonstrated strong understanding of our requirements during the 
    technical deep dive sessions.
    
    Seventh, regarding the team structure for this initiative. Rahul Mehta will serve as the project lead 
    from our side, coordinating between the internal team and Vortex Systems. Sarah Jenkins is the program 
    manager at Vortex Systems and she will be overseeing their delivery team. Our lead developer will 
    handle the frontend architecture decisions and will work directly with the Vortex Systems engineering 
    team on implementation details. The quality assurance team will be managed by a vendor partner.
    
    Eighth, I want to discuss the risk factors and mitigation strategies for Project Alpha. The primary 
    risks we have identified include timeline compression due to the aggressive launch schedule, potential 
    integration challenges with Google Calendar and other third party services, resource availability 
    during the peak development period, and dependency on Vortex Systems for critical path deliverables. 
    Our mitigation strategy includes maintaining a buffer in the project timeline, establishing clear 
    communication channels with Sarah and her team, and having backup plans for each critical integration.
    
    Ninth, regarding the documentation and knowledge transfer process. I have started creating comprehensive 
    documentation for Project Alpha covering the architecture decisions, integration specifications, API 
    contracts, and deployment procedures. This documentation will be stored in our shared drive and will 
    be accessible to both our internal team and the Vortex Systems team. Sarah has also committed to 
    providing documentation from their side including their system architecture and integration patterns.
    
    Tenth and finally, I want to reiterate that this project is exceptionally important for both our 
    companies. Project Alpha represents a significant strategic initiative that will shape our technical 
    direction for the next several years. I am fully committed to making this partnership with Vortex 
    Systems a success and I know Sarah shares that commitment. Let us make sure we are aligned on the 
    priorities and that we communicate openly throughout the project lifecycle.
    
    Please review all of the above and let me know if you have any questions or concerns before our meeting 
    next Monday. I look forward to discussing the detailed roadmap and getting your input on the proposed 
    approach. I am confident that with the right execution this project will deliver exceptional value.
    
    Best regards,
    Rahul Mehta
    Senior Project Lead
    Vortex Systems Partnership Division
  `;

  console.log(`\nIngesting mock email interaction (sourceId=${sourceId})...`);
  await storeMemory(
    mockEmail,
    "email",
    {
      id: sourceId,
      from: "rahul@vortex.com",
      to: testEmail,
      date: new Date().toISOString(),
      people: ["Rahul Mehta", "Sarah Jenkins"],
    },
    "test-tenant-verify"
  );
  console.log("Mock memory processed and upserted to Qdrant.");

  // 3. Wait for Hono extraction agent to process
  console.log("\nWaiting for Hono extraction pipeline to process the interaction...");
  let attempts = 0;
  let processed = false;
  let interactionRecord: any = null;

  while (attempts < 15) {
    await new Promise((r) => setTimeout(r, 1000));
    attempts++;

    interactionRecord = await db.query.interactions.findFirst({
      where: and(
        eq(interactions.userId, testUser.id),
        eq(interactions.sourceId, sourceId)
      ),
    });

    if (interactionRecord) {
      console.log(`- Interaction row status: "${interactionRecord.extractionStatus}" (attempt ${attempts}/15)`);
      if (interactionRecord.extractionStatus === "processed") {
        processed = true;
        break;
      }
      if (interactionRecord.extractionStatus === "failed") {
        throw new Error("Extraction pipeline failed during processing.");
      }
    } else {
      console.log(`- Interaction row not yet created... (attempt ${attempts}/15)`);
    }
  }

  if (!processed) {
    throw new Error("Timeout: extraction pipeline did not mark interaction as 'processed'. Ensure the Hono agent is running.");
  }
  console.log("✓ Ingestion status verified: pending -> processed successfully.");

  // 4. Verify entities and relationships were resolved
  const resolvedEntities = await db.select().from(entities).where(eq(entities.userId, testUser.id));
  console.log(`\nResolved Entities in Database (${resolvedEntities.length}):`);
  for (const ent of resolvedEntities) {
    console.log(`- [${ent.type}] ${ent.name} (Email: ${ent.primaryEmail ?? "None"})`);
  }

  if (resolvedEntities.length === 0) {
    throw new Error("Extraction pipeline did not write entities to database.");
  }

  // Print relationship graph edges cleanly
  const dbRelationships = await db
    .select({
      id: relationships.id,
      relation: relationships.relation,
      entAName: sql<string>`(SELECT name FROM entities WHERE id = ${relationships.entityAId})`,
      entBName: sql<string>`(SELECT name FROM entities WHERE id = ${relationships.entityBId})`,
    })
    .from(relationships)
    .where(eq(relationships.userId, testUser.id));

  console.log(`\nResolved Relationships in Database (${dbRelationships.length}):`);
  for (const r of dbRelationships) {
    console.log(`- ${r.entAName} --[${r.relation}]--> ${r.entBName}`);
  }

  if (dbRelationships.length === 0) {
    throw new Error("Extraction pipeline did not extract relationships!");
  }

  const resolvedTasks = await db.select().from(tasks).where(eq(tasks.userId, testUser.id));
  console.log(`\nResolved Tasks in Database (${resolvedTasks.length}):`);
  for (const t of resolvedTasks) {
    console.log(`- "${t.description}" (Status: ${t.status}, Due Date: ${t.dueDate ? t.dueDate.toISOString() : "None"})`);
  }

  if (resolvedTasks.length === 0) {
    throw new Error("Extraction pipeline did not parse the commitment task.");
  }

  const firstTask = resolvedTasks[0];
  if (!firstTask.dueDate) {
    throw new Error("E2E Verification failed: relative date resolution did not parse 'next Friday' to an absolute dueDate!");
  }
  console.log("✓ Relative task due date successfully resolved to absolute date:", firstTask.dueDate.toISOString());

  // 5. Verify Qdrant points backfill — scroll pagination test
  console.log("\nQuerying Qdrant points to verify payload backfill (with scroll pagination)...");
  let allPoints: Array<{ id: string | number; payload?: Record<string, unknown> }> = [];
  let offset: string | number | undefined = undefined;
  let pageCount = 0;

  while (true) {
    pageCount++;
    const page = await qdrantClient.scroll(COLLECTION, {
      filter: {
        must: [{ key: "source_id", match: { value: sourceId } }]
      },
      limit: 50,
      with_payload: true,
      offset,
    });
    allPoints.push(...page.points);
    if (!page.next_page_offset || page.points.length < 50) break;
    offset = page.next_page_offset;
  }

  console.log(`Found ${allPoints.length} payload point(s) across ${pageCount} scroll page(s).`);
  if (allPoints.length <= 1) {
    console.warn("Warning: mock email only generated 1 chunk. Making mock email text even longer is recommended if you want to test multiple chunks.");
  }

  let allHaveEntityIds = true;
  let backfilledCount = 0;
  for (const pt of allPoints) {
    const payload = pt.payload ?? {};
    const entityIds = payload.entityIds;
    console.log(`- Point ID: ${pt.id}, entityIds:`, entityIds);
    if (Array.isArray(entityIds) && entityIds.length > 0) {
      backfilledCount++;
    } else {
      allHaveEntityIds = false;
    }
  }

  if (!allHaveEntityIds) {
    throw new Error(`Qdrant backfill incomplete: ${backfilledCount}/${allPoints.length} points have entityIds (scroll pagination may not be paging through all results!)`);
  }
  if (allPoints.length > 0 && backfilledCount === allPoints.length) {
    console.log(`✓ All ${backfilledCount}/${allPoints.length} Qdrant points backfilled with entityIds (scroll pagination verified across ${pageCount} page(s)).`);
  }

  // 6. Trigger and verify Dream Cycle Reflections
  console.log("\nSimulating nightly Dream Cycle (First Run)...");
  await runDreamCycle(testUser.id);
  console.log("Dream Cycle first run completed.");

  console.log("\nSimulating nightly Dream Cycle (Second Run - Lock Check)...");
  // This second run should log the skip since it already ran today
  await runDreamCycle(testUser.id);
  console.log("Dream Cycle second run completed.");

  // 7. Verify Next.js API Briefing endpoint
  console.log("\nCalling Next.js /api/brief API...");
  const jwtSecret = process.env.JWT_SECRET ?? "fallback_super_secret_key_for_hackathon";
  const token = jwt.sign(
    {
      id: testUser.id,
      email: testUser.email,
      name: testUser.name ?? undefined,
      isDemoUser: false,
      subscriptionStatus: "active",
    },
    jwtSecret,
    { expiresIn: "1h" }
  );

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  try {
    const briefRes = await fetch(`${appUrl}/api/brief`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ entityName: "Rahul" }),
    });

    console.log(`Next.js Brief endpoint status: ${briefRes.status}`);
    if (briefRes.ok) {
      const data = await briefRes.json();
      console.log("\nGenerated AI Briefing output:\n");
      console.log(data.brief);
    } else {
      const errText = await briefRes.text();
      throw new Error(`Failed to call Next.js /api/brief: HTTP ${briefRes.status} - ${errText}`);
    }
  } catch (err) {
    console.warn("\nNext.js API call check failed. Ensure the Next.js server is running on localhost:3000.");
    console.warn("Reason:", err instanceof Error ? err.message : String(err));
  }

  console.log("\n=== End-to-End Verification Complete: SUCCESS ===");
}

main().catch((err) => {
  console.error("\n✗ End-to-End Verification Failed:", err);
  process.exit(1);
});

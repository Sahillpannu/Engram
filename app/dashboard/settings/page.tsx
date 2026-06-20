import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyJwt } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  users,
  userIntegrations,
  conversations,
  messages,
  cachedEmails,
  cachedCalendarEvents,
  cachedMeetings
} from "@/lib/schema";
import { eq, and, gte, inArray } from "drizzle-orm";
import SettingsContent from "./SettingsContent";

function isMissingRelationError(error: unknown, relationName: string): boolean {
  if (!error) return false;
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  return (
    lower.includes("does not exist") &&
    lower.includes(relationName.toLowerCase())
  );
}

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/login");
  }

  let decoded;
  try {
    decoded = verifyJwt(token);
  } catch (err) {
    console.error("[SETTINGS] Invalid token redirecting to login:", err);
    redirect("/login");
  }

  // Fetch actual user details
  const dbUsers = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);
  const dbUser = dbUsers[0];

  if (!dbUser) {
    redirect("/login");
  }

  // Fetch integrations connected statuses
  const integrations = await db
    .select()
    .from(userIntegrations)
    .where(eq(userIntegrations.userId, dbUser.id));

  const gmailConnected = integrations.some((i) => i.provider === "gmail");
  const calendarConnected = integrations.some((i) => i.provider === "googlecalendar");

  // Calculate actual AI usage today (count messages sent today by the user)
  let todayRequests = 0;
  try {
    const userConvs = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(eq(conversations.userId, dbUser.id));
    
    const convIds = userConvs.map((c) => c.id);
    if (convIds.length > 0) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const todayMsgs = await db
        .select()
        .from(messages)
        .where(
          and(
            inArray(messages.conversationId, convIds),
            eq(messages.role, "user"),
            gte(messages.createdAt, todayStart)
          )
        );
      todayRequests = todayMsgs.length;
    }
  } catch (usageErr) {
    console.error("[SETTINGS] Failed to calculate AI usage:", usageErr);
  }

  // Gather index statistics for the Privacy section
  let emailsCount = 0;
  let meetingsCount = 0;
  let documentsCount = 0; // Calendar events count as documents indexed
  try {
    const emails = await db
      .select()
      .from(cachedEmails)
      .where(eq(cachedEmails.userId, dbUser.id));
    emailsCount = emails.length;

    try {
      const meetings = await db
        .select()
        .from(cachedMeetings)
        .where(eq(cachedMeetings.userId, dbUser.id));
      meetingsCount = meetings.length;
    } catch (meetingsErr) {
      // Some environments are missing cached_meetings until the meeting migration is run.
      // Treat it as an empty dataset so settings stays usable.
      if (!isMissingRelationError(meetingsErr, "cached_meetings")) {
        throw meetingsErr;
      }
      meetingsCount = 0;
    }

    const calendarEvents = await db
      .select()
      .from(cachedCalendarEvents)
      .where(eq(cachedCalendarEvents.userId, dbUser.id));
    documentsCount = calendarEvents.length;
  } catch (statsErr) {
    console.error("[SETTINGS] Failed to calculate stats:", statsErr);
  }

  // Ensure subscription status for hitesh / demo user defaults to active
  const isHitesh = dbUser.email.toLowerCase() === "hiteshdhayal@gmail.com";
  const isDemo = decoded.isDemoUser || decoded.id === "demo-user";
  const plan = isHitesh || isDemo ? "active" : (dbUser.subscriptionStatus || "inactive");

  return (
    <SettingsContent
      user={{
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name || ""
      }}
      gmailConnected={gmailConnected}
      calendarConnected={calendarConnected}
      usage={{
        todayRequests,
        maxRequests: 100
      }}
      plan={plan}
      stats={{
        emailsCount,
        meetingsCount,
        documentsCount
      }}
    />
  );
}

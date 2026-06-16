import "dotenv/config";
import { queryKnowledgeBase } from "./src/tools/memory.js";
import { searchEmails, draftEmail, sendEmail, getEmailDetails } from "./src/tools/gmail.js";
import { getCalendarEvents, createCalendarEvent, getAvailability, updateCalendarEvent, findFreeSlots } from "./src/tools/calendar.js";
import { searchSlack, postToSlack } from "./src/tools/slack.js";
import { searchWeb, saveResearchToNotion } from "./src/tools/research.js";
import { createIssue, listIssues } from "./src/tools/linear.js";
import { searchNotion, createNotionPage } from "./src/tools/notion.js";

const allTools = [
  queryKnowledgeBase,
  searchEmails, getEmailDetails, draftEmail, sendEmail,
  getCalendarEvents, createCalendarEvent, getAvailability, updateCalendarEvent, findFreeSlots,
  searchSlack, postToSlack,
  searchWeb, saveResearchToNotion,
  createIssue, listIssues,
  searchNotion, createNotionPage,
];

console.log("[AGENT] Registered tools:", JSON.stringify(allTools.map(t => t.name), null, 2));

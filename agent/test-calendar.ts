import "dotenv/config";
import { corsairRun } from "./src/lib/corsair.js";

const result = await corsairRun("hitesh", "googlecalendar.api.events.getMany", {
  calendarId: "primary",
  maxResults: 3,
  singleEvents: true,
  timeMin: new Date().toISOString(),
});

console.log("=== CALENDAR CONNECTION TEST ===");
console.log(JSON.stringify(result, null, 2));

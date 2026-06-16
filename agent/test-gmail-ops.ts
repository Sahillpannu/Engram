import "dotenv/config";
import { createClient } from "@corsair-dev/app";
import { listOperations } from "corsair";

const corsair = createClient({
  apiKey: process.env.CORSAIR_DEV_KEY || process.env.CORSAIR_API_KEY!,
});

console.log("Registered operations for gmail:");
try {
  // listOperations expects a corsair instance. Let's see if we can pass the client or instance.
  const inst = corsair.instance(process.env.CORSAIR_INSTANCE_ID!);
  const ops = listOperations(inst as any, { plugin: "gmail" });
  console.log(ops);
} catch (err: any) {
  console.error("Error listing operations:", err.message || err);
}
